const JSDELIVR_CDN_BASE = 'https://cdn.jsdelivr.net/gh/LeftAndBlue/plume-themes@main';
const JSDELIVR_STATS_URL =
  'https://data.jsdelivr.com/v1/stats/packages/gh/LeftAndBlue/plume-themes@main/files?period=year';
const LOCAL_DOWNLOADS_KEY = 'plumeThemes.localDownloads.v1';

const THUMB_LOGIC_WIDTH = 640;

const state = {
  mode: 'all',
  sortByDownloads: false,
  query: '',
  themes: [],
  liveStats: new Map(),
  localDownloads: readLocalDownloads(),
  activeTheme: null,
  showSidebar: true,
  headingStyle: 'default',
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

function resolveThemeBase(th) {
  return th.base === 'night' || th.base === 'white'
    ? th.base
    : th.dark
      ? 'night'
      : 'white';
}

function buildThumbAppHtml(th) {
  const base = resolveThemeBase(th);
  const mode = th.dark ? 'dark' : 'light';
  const shortTitle = th.nameEn || th.name;
  const fileLabel = `${th.id}.md`;

  return `
    <div class="plume-scope plume-thumb-stage" data-theme="${escapeHtml(th.id)}" data-base="${base}" data-mode="${mode}" data-heading-style="default">
      <div class="plume-app">
        <div class="plume-topbar">
          <div class="plume-topbar-left">
            <span class="plume-topbar-menu" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="plume-topbar-title">${escapeHtml(fileLabel)}</span>
          </div>
          <div class="plume-topbar-win" aria-hidden="true">
            <span class="plume-win-dot plume-win-min"></span>
            <span class="plume-win-dot plume-win-max"></span>
            <span class="plume-win-dot plume-win-close"></span>
          </div>
        </div>
        <div class="plume-body">
          <aside class="plume-sidebar" aria-hidden="true">
            <div class="plume-sidebar-head">大纲</div>
            <div class="plume-outline">
              <div class="plume-outline-item is-active">${escapeHtml(shortTitle)}</div>
              <div class="plume-outline-item is-h2">排版与代码</div>
              <div class="plume-outline-item is-h2">表格与导出</div>
            </div>
          </aside>
          <div class="plume-editor-pane">
            <div class="cm-editor">
              <div class="cm-scroller">
                <div class="cm-gutters cm-gutters-before" aria-hidden="true">
                  <span class="cm-gutter-mark" style="top: 32px">▾</span>
                  <span class="cm-gutter-mark" style="top: 152px">▾</span>
                </div>
                <div class="cm-content">
                  <div class="cm-line cm-heading cm-h1">${escapeHtml(shortTitle)}</div>
                  <div class="cm-line cm-p">好的主题不会喧宾夺主，让 <span class="cm-link">链接</span>、<span class="cm-mark">高亮</span> 与 <span class="cm-inline-code">code()</span> 自然呼吸。</div>
                  <div class="cm-line cm-heading cm-h2">排版与代码</div>
                  <div class="cm-line cm-quote cm-quote-first cm-quote-last">安静、清晰、克制的 Markdown 写作体验。</div>
                  <div class="plume-code-block">
                    <div class="plume-code-bar">
                      <span class="plume-mac-dots"><i></i><i></i><i></i></span>
                      <span>TypeScript</span>
                    </div>
                    <div class="plume-code-body">
                      <div class="cm-code-line"><span class="cm-code-ln">1</span><span><span class="syn-cm tok-comment">// Plume single-file theme</span></span></div>
                      <div class="cm-code-line"><span class="cm-code-ln">2</span><span><span class="syn-kw tok-keyword">export const</span> <span class="syn-fn tok-function">theme</span> <span class="syn-op tok-operator">=</span> <span class="syn-str tok-string">"${escapeHtml(th.id)}"</span>;</span></div>
                      <div class="cm-code-line"><span class="cm-code-ln">3</span><span><span class="syn-kw tok-keyword">const</span> <span class="syn-name">lineHeight</span> <span class="syn-op tok-operator">=</span> <span class="syn-num tok-number">1.75</span>;</span></div>
                      <div class="cm-code-line"><span class="cm-code-ln">4</span><span><span class="syn-kw tok-keyword">return</span> <span class="syn-fn tok-function">applyTheme</span>(<span class="syn-name">theme</span>, <span class="syn-name">lineHeight</span>);</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="plume-statusbar" aria-hidden="true">
          <div class="plume-status-left">
            <span class="plume-status-icon"></span>
            <span>所见即所得</span>
          </div>
          <div class="plume-status-right">
            <span>UTF-8</span>
            <span>${th.dark ? 'Dark' : 'Light'}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function buildModalAppHtml(th) {
  const fileLabel = `${th.id}.md`;
  const tagsText = (th.tags || []).slice(0, 3).join(', ') || (th.dark ? 'dark' : 'light');

  return `
    <div class="plume-app${state.showSidebar ? '' : ' is-sidebar-hidden'}" id="pv-app">
      <div class="plume-topbar">
        <div class="plume-topbar-left">
          <span class="plume-topbar-menu" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="plume-topbar-title">${escapeHtml(fileLabel)}</span>
        </div>
        <div class="plume-topbar-win" aria-hidden="true">
          <span class="plume-win-dot plume-win-min"></span>
          <span class="plume-win-dot plume-win-max"></span>
          <span class="plume-win-dot plume-win-close"></span>
        </div>
      </div>
      <div class="plume-body">
        <aside class="plume-sidebar" aria-label="文档大纲">
          <div class="plume-sidebar-head">大纲</div>
          <div class="plume-outline">
            <button type="button" class="plume-outline-item is-active" data-jump="pv-sec-h1">春夜随笔与写作排版</button>
            <button type="button" class="plume-outline-item is-h2" data-jump="pv-sec-list">列表与提示框</button>
            <button type="button" class="plume-outline-item is-h2" data-jump="pv-sec-code">代码与表格</button>
            <button type="button" class="plume-outline-item is-h3" data-jump="pv-sec-table">元素对照表</button>
          </div>
        </aside>
        <div class="plume-editor-pane" id="pv-editor-pane">
          <div class="cm-editor">
            <div class="cm-scroller">
              <div class="cm-gutters cm-gutters-before" aria-hidden="true">
                <span class="cm-gutter-mark" style="top: 122px">▾</span>
                <span class="cm-gutter-mark" style="top: 392px">▾</span>
                <span class="cm-gutter-mark" style="top: 676px">▾</span>
              </div>
              <div class="cm-content">
                <div class="cm-frontmatter">
                  <div class="cm-frontmatter-title">Frontmatter</div>
                  <div class="cm-frontmatter-row"><span>theme</span><span>${escapeHtml(th.name)} (${escapeHtml(th.id)})</span></div>
                  <div class="cm-frontmatter-row"><span>author</span><span>${escapeHtml(th.author)} · v${escapeHtml(th.version)}</span></div>
                  <div class="cm-frontmatter-row"><span>tags</span><span>${escapeHtml(tagsText)}</span></div>
                </div>

                <div class="cm-line cm-heading cm-h1" id="pv-sec-h1">春夜随笔与写作排版</div>

                <div class="cm-line cm-p">
                  Plume 是一款<span class="cm-strong">所见即所得</span>的 Markdown 编辑器，支持 <span class="cm-em">斜体强调</span>、<span class="cm-link">内联链接</span>、<span class="cm-mark">文本高亮</span>、<span class="cm-inline-code">inlineCode()</span> 与 <span class="cm-kbd">Ctrl+K</span> 快捷键，并保持 <span class="cm-selection-demo">选区高亮</span> 柔和不刺眼。<span class="cm-fn-ref">[1]</span>
                </div>

                <div class="cm-line cm-quote cm-quote-first cm-quote-last">好的主题不会喧宾夺主，它只是让文字安静、有层次地落在纸面上。</div>

                <div class="cm-line cm-heading cm-h2" id="pv-sec-list">列表与提示框</div>

                <div class="cm-line cm-quote cm-callout cm-callout-tip cm-quote-first cm-quote-last"><span class="cm-callout-label">TIP</span>所有样式直接由当前主题真实 CSS 驱动，可点击右上角切换标题预设与大纲侧栏。</div>
                <div class="cm-line cm-quote cm-callout cm-callout-note cm-quote-first cm-quote-last"><span class="cm-callout-label">NOTE</span>深浅色外壳变量独立隔离，完整还原客户端菜单栏、侧栏与状态栏配色。</div>

                <div class="cm-line cm-li"><span class="cm-bullet">•</span>正文层级、段间距与行高保持舒适节奏</div>
                <div class="cm-line cm-li"><span class="cm-task-box is-checked">✓</span><span class="cm-task-done">适配 Plume 基础变量与语法高亮令牌</span></div>
                <div class="cm-line cm-li"><span class="cm-task-box"></span>导出 PDF / HTML / 公众号保持视觉一致</div>

                <div class="cm-line cm-heading cm-h2" id="pv-sec-code">代码与表格</div>

                <div class="plume-code-block">
                  <div class="plume-code-bar">
                    <span class="plume-mac-dots"><i></i><i></i><i></i></span>
                    <span>TypeScript</span>
                  </div>
                  <div class="plume-code-body">
                    <div class="cm-code-line"><span class="cm-code-ln">1</span><span><span class="syn-cm tok-comment">// 实时主题配色与高亮示例</span></span></div>
                    <div class="cm-code-line"><span class="cm-code-ln">2</span><span><span class="syn-kw tok-keyword">export function</span> <span class="syn-fn tok-function">applyTheme</span>(<span class="syn-name">id</span><span class="syn-op tok-operator">:</span> <span class="syn-type tok-typeName">string</span>) {</span></div>
                    <div class="cm-code-line"><span class="cm-code-ln">3</span><span>  <span class="syn-kw tok-keyword">const</span> <span class="syn-name">lineHeight</span> <span class="syn-op tok-operator">=</span> <span class="syn-num tok-number">1.75</span>;</span></div>
                    <div class="cm-code-line"><span class="cm-code-ln">4</span><span>  <span class="syn-kw tok-keyword">return</span> <span class="syn-str tok-string">\`Plume:\${id}@\${lineHeight}\`</span>;</span></div>
                    <div class="cm-code-line"><span class="cm-code-ln">5</span><span>}</span></div>
                  </div>
                </div>

                <div class="cm-line cm-heading cm-h3" id="pv-sec-table">元素对照表</div>

                <div class="cm-table-wrap">
                  <div class="cm-table-scroll">
                    <table>
                      <thead><tr><th>元素</th><th>表现</th><th>导出支持</th></tr></thead>
                      <tbody>
                        <tr><td>标题与正文</td><td>层级分明、对比柔和</td><td>PDF / HTML / 公众号</td></tr>
                        <tr><td>代码块</td><td>语法着色清晰护眼</td><td>与编辑器保持一致</td></tr>
                        <tr><td>引用与提示框</td><td>语义色区分克制清晰</td><td>所见即所得</td></tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <hr class="cm-hr" />

                <div class="cm-footnote"><sup>1</sup> 预览数据源自仓库中的真实 <code>${escapeHtml(th.cssPath)}</code> 与 Plume 基础样式变量。</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="plume-statusbar">
        <div class="plume-status-left">
          <span class="plume-status-icon" aria-hidden="true"></span>
          <span>所见即所得</span>
          <span>v${escapeHtml(th.version)}</span>
        </div>
        <div class="plume-status-right">
          <span>368 字</span>
          <span>UTF-8 · LF</span>
          <span>${th.dark ? 'Dark' : 'Light'}</span>
        </div>
      </div>
    </div>
  `;
}

function syncThumbScale() {
  const grid = $('theme-grid');
  const firstThumb = grid.querySelector('.theme-thumb');
  if (!firstThumb) return;
  const w = firstThumb.getBoundingClientRect().width;
  if (w > 0) {
    grid.style.setProperty('--thumb-scale', (w / THUMB_LOGIC_WIDTH).toFixed(4));
  }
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
      <div class="theme-thumb">${buildThumbAppHtml(th)}</div>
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
  syncThumbScale();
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

function syncPreviewControls() {
  const sidebarBtn = $('pv-toggle-sidebar');
  if (sidebarBtn) {
    sidebarBtn.classList.toggle('is-active', state.showSidebar);
    sidebarBtn.setAttribute('aria-pressed', String(state.showSidebar));
  }
  const app = $('pv-app');
  if (app) {
    app.classList.toggle('is-sidebar-hidden', !state.showSidebar);
  }
  document.querySelectorAll('#pv-heading-style .ctrl-seg-btn').forEach((btn) => {
    const on = btn.dataset.style === state.headingStyle;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  $('pv-stage').setAttribute('data-heading-style', state.headingStyle);
}

function bindModalOutline() {
  const stage = $('pv-stage');
  const buttons = stage.querySelectorAll('.plume-outline-item[data-jump]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((el) => el.classList.toggle('is-active', el === btn));
      const target = document.getElementById(btn.dataset.jump);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function openPreview(th, { updateHash = true } = {}) {
  state.activeTheme = th;
  $('pv-title').textContent = th.name;
  updateModalMeta();
  $('pv-download').href = `./${th.cssPath}`;
  $('pv-download').download = `${th.id}.css`;

  const stage = $('pv-stage');
  stage.setAttribute('data-theme', th.id);
  stage.setAttribute('data-base', resolveThemeBase(th));
  stage.setAttribute('data-mode', th.dark ? 'dark' : 'light');
  stage.setAttribute('data-heading-style', state.headingStyle);
  stage.innerHTML = buildModalAppHtml(th);
  $('live-theme-style').textContent = '';

  bindModalOutline();
  syncPreviewControls();
  $('preview-modal').hidden = false;

  if (updateHash && window.location.hash !== `#${th.id}`) {
    history.replaceState(null, '', `#${encodeURIComponent(th.id)}`);
  }
}

function closePreview() {
  $('preview-modal').hidden = true;
  $('live-theme-style').textContent = '';
  $('pv-stage').replaceChildren();
  state.activeTheme = null;
  if (window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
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
  $('pv-toggle-sidebar').addEventListener('click', () => {
    state.showSidebar = !state.showSidebar;
    syncPreviewControls();
  });
  $('pv-heading-style').addEventListener('click', (e) => {
    const btn = e.target.closest('.ctrl-seg-btn');
    if (!btn) return;
    state.headingStyle = btn.dataset.style || 'default';
    syncPreviewControls();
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

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => syncThumbScale());
    ro.observe($('theme-grid'));
  } else {
    window.addEventListener('resize', syncThumbScale);
  }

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

    const hashId = decodeURIComponent((window.location.hash || '').replace(/^#/, '').trim());
    if (hashId) {
      const match = state.themes.find((t) => t.id === hashId);
      if (match) openPreview(match, { updateHash: false });
    }
  } catch {
    $('empty-state').textContent = '加载主题列表失败';
    $('empty-state').hidden = false;
  }
}

init();
