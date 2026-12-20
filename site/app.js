const JSDELIVR_CDN_BASE = 'https://cdn.jsdelivr.net/gh/LeftAndBlue/plume-themes@main';
const JSDELIVR_STATS_URL =
  'https://data.jsdelivr.com/v1/stats/packages/gh/LeftAndBlue/plume-themes@main/files?period=year';
const LOCAL_DOWNLOADS_KEY = 'plumeThemes.localDownloads.v1';

const SAMPLE_HTML = `
  <h1 class="cm-heading-1">春夜随笔与写作排版</h1>
  <p>Plume 是一款<strong>所见即所得</strong>的 Markdown 编辑器。正文支持 <a href="#preview">链接</a>、<mark>文本高亮</mark> 与 <code>inlineCode()</code> 行内代码，让排版细节自然呈现。</p>
  <blockquote class="cm-quote-line">好的主题不会喧宾夺主，它只是让文字安静、有层次地落在纸面上。</blockquote>
  <h2 class="cm-heading-2">代码与表格</h2>
  <pre><code><span class="syn-cm">// 主题配色示例</span>
<span class="syn-kw">export function</span> <span class="syn-fn">applyTheme</span>(id<span class="syn-op">:</span> <span class="syn-type">string</span>) {
  <span class="syn-kw">const</span> lineHeight <span class="syn-op">=</span> <span class="syn-num">1.75</span>;
  <span class="syn-kw">return</span> <span class="syn-str">\`Plume:\${id}@\${lineHeight}\`</span>;
}</code></pre>
  <table>
    <thead><tr><th>元素</th><th>表现</th><th>导出</th></tr></thead>
    <tbody>
      <tr><td>标题与正文</td><td>层级分明、对比柔和</td><td>PDF / HTML / 公众号</td></tr>
      <tr><td>代码块</td><td>语法着色清晰护眼</td><td>与编辑器保持一致</td></tr>
    </tbody>
  </table>
`;

const state = {
  mode: 'all',
  sortByDownloads: false,
  query: '',
  themes: [],
  liveStats: new Map(),
  localDownloads: readLocalDownloads(),
  activeTheme: null,
  cssCache: new Map(),
};

const $ = (id) => document.getElementById(id);

function readLocalDownloads() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_DOWNLOADS_KEY) || '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

function bumpLocalDownload(id) {
  state.localDownloads[id] = (Number(state.localDownloads[id]) || 0) + 1;
  try {
    localStorage.setItem(LOCAL_DOWNLOADS_KEY, JSON.stringify(state.localDownloads));
  } catch {
    /* ignore */
  }
}

function getDownloadCount(th) {
  const base = Math.max(Number(th.downloads) || 0, state.liveStats.get(th.cssPath) || 0);
  const local = Number(state.localDownloads[th.id]) || 0;
  return base + local;
}

function formatCount(n) {
  const num = Math.max(0, Number(n) || 0);
  if (num >= 10000) return `${(num / 1000).toFixed(0)}k`;
  if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(num);
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => { el.hidden = true; }, 2000);
}

function getFilteredThemes() {
  const q = state.query.trim().toLowerCase();
  const list = state.themes.filter((th) => {
    if (state.mode === 'light' && th.dark) return false;
    if (state.mode === 'dark' && !th.dark) return false;
    if (q) {
      const hay = [th.id, th.name, th.nameEn, th.author, ...(th.tags || [])]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  if (state.sortByDownloads) {
    list.sort((a, b) => getDownloadCount(b) - getDownloadCount(a) || a.id.localeCompare(b.id));
  }
  return list;
}

function buildSpecimenHtml(th) {
  const p = th.preview || {};
  const font = p.serif ? 'var(--font-serif)' : 'var(--font-sans)';
  const align = p.h1Align === 'center' ? 'center' : 'left';
  const isRuled = th.id === 'academic-serif' || th.id === 'blubook';
  const isBar = th.id === 'wechat-emerald' || th.id === 'cyber-ink' || th.id === 'phycat-mint';
  const shortTitle = th.nameEn || th.name;

  return `
    <div class="thumb-page" style="background:${escapeHtml(p.bg)};color:${escapeHtml(p.text)};font-family:${font}">
      <div class="thumb-h1${isRuled ? ' is-ruled' : ''}" style="color:${escapeHtml(p.heading)};text-align:${align};border-color:${escapeHtml(p.accent)}">${escapeHtml(shortTitle)}</div>
      <p class="thumb-p">好的主题不会喧宾夺主，让 <span style="color:${escapeHtml(p.accent)}">链接</span>、<mark style="background:${escapeHtml(p.markBg || 'rgba(255,226,120,0.35)')}">高亮</mark> 与 <code style="background:${escapeHtml(p.codeBg)};color:${escapeHtml(p.codeText)}">code()</code> 自然呼吸。</p>
      <div class="thumb-h2${isBar ? ' is-bar' : ''}" style="color:${escapeHtml(p.heading)};border-left-color:${escapeHtml(p.accent)}">排版与代码</div>
      <div class="thumb-quote" style="border-left-color:${escapeHtml(p.quoteBar)};background:${escapeHtml(p.quoteBg)};color:${escapeHtml(p.textMuted)}">安静、清晰、克制的 Markdown 写作体验。</div>
      <div class="thumb-code" style="background:${escapeHtml(p.fenceBg || p.codeBg)};border-color:${escapeHtml(p.fenceBorder || p.border)};color:${escapeHtml(p.fenceText || p.text)}"><span style="color:${escapeHtml(p.synKeyword)}">const</span> <span style="color:${escapeHtml(p.synFunc)}">theme</span> = <span style="color:${escapeHtml(p.synString)}">"${escapeHtml(th.id)}"</span>;
<span style="color:${escapeHtml(p.synComment)}">// Plume single-file theme</span></div>
    </div>
  `;
}

function renderGrid() {
  const grid = $('theme-grid');
  const empty = $('empty-state');
  const list = getFilteredThemes();
  grid.replaceChildren();
  empty.hidden = list.length > 0;

  for (const th of list) {
    const count = getDownloadCount(th);
    const item = document.createElement('a');
    item.className = 'theme-item';
    item.href = `#${encodeURIComponent(th.id)}`;
    item.innerHTML = `
      <div class="theme-thumb">${buildSpecimenHtml(th)}</div>
      <div class="theme-caption">
        <p class="theme-name">${escapeHtml(th.nameEn || th.name)}</p>
        <span class="theme-downloads" title="下载量 ${count}">↓ ${escapeHtml(formatCount(count))}</span>
      </div>
    `;
    item.addEventListener('click', (e) => {
      e.preventDefault();
      openPreview(th);
    });
    grid.appendChild(item);
  }
}

function updateModalMeta() {
  const th = state.activeTheme;
  if (!th) return;
  const count = getDownloadCount(th);
  $('pv-meta').textContent = `v${th.version} · ${th.author} · ↓ ${formatCount(count)}`;
}

async function fetchThemeCss(th) {
  if (state.cssCache.has(th.id)) return state.cssCache.get(th.id);
  const res = await fetch(`./${th.cssPath}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const css = await res.text();
  state.cssCache.set(th.id, css);
  return css;
}

async function triggerTrackedDownload(th) {
  let css = '';
  try {
    // 优先走 jsDelivr CDN，使网页端下载与 Plume 客户端安装共用真实统计
    const cdnRes = await fetch(`${JSDELIVR_CDN_BASE}/${th.cssPath}`);
    if (cdnRes.ok) css = await cdnRes.text();
  } catch {
    /* fallback to local */
  }
  if (!css) {
    css = await fetchThemeCss(th);
  }
  const blob = new Blob([css], { type: 'text/css;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = `${th.id}.css`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);

  bumpLocalDownload(th.id);
  updateModalMeta();
  renderGrid();
}

async function openPreview(th) {
  state.activeTheme = th;
  $('pv-title').textContent = th.name;
  updateModalMeta();
  $('pv-download').href = `./${th.cssPath}`;
  $('pv-download').download = `${th.id}.css`;
  $('pv-stage').setAttribute('data-theme', th.id);
  $('pv-article').innerHTML = SAMPLE_HTML;
  $('preview-modal').hidden = false;

  try {
    const css = await fetchThemeCss(th);
    const scoped = css.replace(
      new RegExp(`:root\\[data-theme=["']${th.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']\\]`, 'g'),
      `#pv-stage[data-theme="${th.id}"]`,
    );
    $('live-theme-style').textContent = scoped;
  } catch {
    showToast('加载主题样式失败');
  }
}

function closePreview() {
  $('preview-modal').hidden = true;
  $('live-theme-style').textContent = '';
  state.activeTheme = null;
}

async function loadLiveStats() {
  try {
    const res = await fetch(JSDELIVR_STATS_URL);
    if (!res.ok) return;
    const files = await res.json();
    if (!Array.isArray(files)) return;
    let updated = false;
    for (const item of files) {
      const name = String(item?.name || '').replace(/^\/+/, '');
      const hits = Number(item?.hits?.total || 0);
      if (name.startsWith('themes/') && name.endsWith('.css') && hits > 0) {
        state.liveStats.set(name, hits);
        updated = true;
      }
    }
    if (updated) {
      renderGrid();
      updateModalMeta();
    }
  } catch {
    /* ignore */
  }
}

async function init() {
  $('mode-filter').addEventListener('click', (e) => {
    const btn = e.target.closest('.mode-tab');
    if (!btn) return;
    state.mode = btn.dataset.mode;
    document.querySelectorAll('#mode-filter .mode-tab').forEach((el) => {
      const on = el === btn;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-selected', String(on));
    });
    renderGrid();
  });

  $('sort-toggle').addEventListener('click', () => {
    state.sortByDownloads = !state.sortByDownloads;
    $('sort-toggle').classList.toggle('is-active', state.sortByDownloads);
    renderGrid();
  });

  $('search-input').addEventListener('input', (e) => {
    state.query = e.target.value;
    renderGrid();
  });

  $('pv-download').addEventListener('click', async (e) => {
    if (!state.activeTheme) return;
    e.preventDefault();
    try {
      await triggerTrackedDownload(state.activeTheme);
    } catch {
      window.location.href = `./${state.activeTheme.cssPath}`;
    }
  });

  $('pv-close').addEventListener('click', closePreview);
  $('preview-modal').addEventListener('click', (e) => {
    if (e.target === $('preview-modal')) closePreview();
  });
  $('pv-copy-css').addEventListener('click', async () => {
    if (!state.activeTheme) return;
    try {
      const css = await fetchThemeCss(state.activeTheme);
      await navigator.clipboard.writeText(css);
      showToast('已复制 CSS');
    } catch {
      showToast('复制失败，请直接下载 .css');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('preview-modal').hidden) closePreview();
  });

  try {
    const res = await fetch('./registry.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    state.themes = Array.isArray(data.themes) ? data.themes : [];
    renderGrid();
    loadLiveStats();
  } catch {
    $('empty-state').textContent = '加载主题列表失败';
    $('empty-state').hidden = false;
  }
}

init();
