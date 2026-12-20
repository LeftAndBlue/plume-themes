const I18N = {
  zh: {
    'nav.submit': '投稿主题',
    'hero.title': '为 Plume 挑选一套顺手的写作皮肤',
    'hero.subtitle': '精调的社区与官方单文件 CSS 主题库。支持在网页端实时预览与下载，也可在 Plume 客户端「主题 → 在线主题库」中一键安装与更新。',
    'hero.repo': 'GitHub 仓库',
    'hero.guide': '安装说明',
    'filter.searchPh': '搜索主题名称、作者或标签…',
    'filter.all': '全部',
    'filter.light': '浅色',
    'filter.dark': '深色',
    'sort.default': '默认排序',
    'sort.name': '按名称',
    'sort.size': '按体积',
    'grid.empty': '没有找到匹配的主题，试试清空筛选条件。',
    'footer.contribute': '提交你的主题 PR',
    'btn.preview': '实时预览',
    'btn.download': '下载 .css',
    'tag.all': '全部标签',
    'mode.light': '浅色',
    'mode.dark': '深色',
    'stat.total': '共 {n} 套主题',
    'stat.split': '{l} 浅色 · {d} 深色',
    'pv.copyCss': '复制 CSS',
    'pv.download': '下载 .css',
    'pv.workspace': '工作区',
    'toast.copied': '已复制主题 CSS 到剪贴板',
    'toast.copyFail': '复制失败，请直接下载 .css',
    'toast.loadFail': '加载主题列表失败',
    'guide.title': '如何安装主题',
    'guide.m1Title': '方法一：Plume 客户端内一键安装（推荐）',
    'guide.m1s1': '打开 Plume，进入「主题 → 在线主题库…」（或按 Ctrl+P 搜索在线主题库）。',
    'guide.m1s2': '点击任意主题的「预览」即可实时套用到当前编辑区。',
    'guide.m1s3': '点击「安装」自动下载保存到主题文件夹并启用，后续有新版本会显示「更新」。',
    'guide.m2Title': '方法二：下载 .css 手动导入',
    'guide.m2s1': '在任意主题卡片点击「下载 .css」。',
    'guide.m2s2': '在 Plume 中打开「主题商店 → 导入 CSS…」选中文件，或直接放进主题目录等待自动热重载。',
    'guide.mirrorTitle': '当前主题库源地址：',
  },
  en: {
    'nav.submit': 'Submit Theme',
    'hero.title': 'Find your next favorite look for Plume',
    'hero.subtitle': 'Curated single-file CSS themes for Plume Markdown Editor. Live-preview and download on the web, or install and update in one click inside the app.',
    'hero.repo': 'GitHub Repo',
    'hero.guide': 'How to Install',
    'filter.searchPh': 'Search by name, author, or tag…',
    'filter.all': 'All',
    'filter.light': 'Light',
    'filter.dark': 'Dark',
    'sort.default': 'Default',
    'sort.name': 'Name',
    'sort.size': 'Size',
    'grid.empty': 'No themes match your filters. Try clearing them.',
    'footer.contribute': 'Submit a Theme PR',
    'btn.preview': 'Live Preview',
    'btn.download': 'Download .css',
    'tag.all': 'All tags',
    'mode.light': 'Light',
    'mode.dark': 'Dark',
    'stat.total': '{n} Themes',
    'stat.split': '{l} Light · {d} Dark',
    'pv.copyCss': 'Copy CSS',
    'pv.download': 'Download .css',
    'pv.workspace': 'Workspace',
    'toast.copied': 'Theme CSS copied to clipboard',
    'toast.copyFail': 'Copy failed — please download the .css file',
    'toast.loadFail': 'Failed to load theme registry',
    'guide.title': 'How to Install Themes',
    'guide.m1Title': 'Option 1: One-click install in Plume (Recommended)',
    'guide.m1s1': 'Open Plume and go to Theme → Online Gallery… (or search via Ctrl+P).',
    'guide.m1s2': 'Click Preview on any theme to try it live in your editor.',
    'guide.m1s3': 'Click Install to save and activate it. Future releases show an Update button.',
    'guide.m2Title': 'Option 2: Download & Import .css',
    'guide.m2s1': 'Click Download .css on any theme card.',
    'guide.m2s2': 'Use Theme Store → Import CSS… in Plume, or drop the file into the themes folder.',
    'guide.mirrorTitle': 'Registry Base URL:',
  },
};

const SAMPLES = {
  zh: `
    <h1 class="cm-heading-1">春夜随笔与写作排版</h1>
    <p>Plume 是一款<strong>所见即所得</strong>的 Markdown 编辑器。你可以插入 <a href="#preview">超链接</a>、<mark>荧光高亮</mark> 以及 <code>inlineCode()</code> 行内代码，实时感受字里行间的呼吸感。</p>
    <blockquote class="cm-quote-line">好的主题不会喧宾夺主，它只是让文字更安静、更有层次地落在纸面上。</blockquote>
    <h2 class="cm-heading-2">代码与语法高亮</h2>
    <pre><code><span class="syn-cm">// 主题渲染示例</span>
<span class="syn-kw">export function</span> <span class="syn-fn">applyTheme</span>(id<span class="syn-op">:</span> <span class="syn-type">string</span>) {
  <span class="syn-kw">const</span> ratio <span class="syn-op">=</span> <span class="syn-num">1.75</span>;
  <span class="syn-kw">return</span> <span class="syn-str">\`Plume:\${id}@\${ratio}\`</span>;
}</code></pre>
    <table>
      <thead><tr><th>元素</th><th>作用</th><th>状态</th></tr></thead>
      <tbody>
        <tr><td>标题层级</td><td>引导长文阅读结构</td><td>✓ 清晰</td></tr>
        <tr><td>代码块</td><td>区分关键字与字符串</td><td>✓ 护眼</td></tr>
      </tbody>
    </table>
    <ul class="mockup-tasks">
      <li><input type="checkbox" checked disabled /> <span>支持单文件 CSS 热重载</span></li>
      <li><input type="checkbox" disabled /> <span>导出 PDF / HTML / 微信公众号保持一致</span></li>
    </ul>
  `,
  en: `
    <h1 class="cm-heading-1">Typography &amp; Calm Writing</h1>
    <p>Plume is a <strong>WYSIWYG</strong> Markdown editor. Mix <a href="#preview">accent links</a>, <mark>highlights</mark>, and <code>inlineCode()</code> seamlessly with crisp contrast across long sessions.</p>
    <blockquote class="cm-quote-line">A great theme never competes with your words — it lets structure and rhythm breathe naturally.</blockquote>
    <h2 class="cm-heading-2">Syntax Highlighting</h2>
    <pre><code><span class="syn-cm">// Sample theme preview</span>
<span class="syn-kw">export function</span> <span class="syn-fn">applyTheme</span>(id<span class="syn-op">:</span> <span class="syn-type">string</span>) {
  <span class="syn-kw">const</span> lineHeight <span class="syn-op">=</span> <span class="syn-num">1.75</span>;
  <span class="syn-kw">return</span> <span class="syn-str">\`Plume:\${id}@\${lineHeight}\`</span>;
}</code></pre>
    <table>
      <thead><tr><th>Element</th><th>Role</th><th>Status</th></tr></thead>
      <tbody>
        <tr><td>Headings</td><td>Guide visual hierarchy</td><td>✓ Balanced</td></tr>
        <tr><td>Code block</td><td>Distinct tokens &amp; comments</td><td>✓ Readable</td></tr>
      </tbody>
    </table>
    <ul class="mockup-tasks">
      <li><input type="checkbox" checked disabled /> <span>Single-file CSS with hot reload</span></li>
      <li><input type="checkbox" disabled /> <span>Synced across PDF / HTML / DOCX exports</span></li>
    </ul>
  `,
};

const state = {
  lang: 'zh',
  shell: 'light',
  mode: 'all',
  tag: 'all',
  sort: 'default',
  query: '',
  registry: null,
  themes: [],
  activeTheme: null,
  sampleLang: 'zh',
  cssCache: new Map(),
};

const $ = (id) => document.getElementById(id);

function t(key, vars = {}) {
  let s = (I18N[state.lang] && I18N[state.lang][key]) || I18N.zh[key] || key;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => { el.hidden = true; }, 2200);
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

function applyStaticI18n() {
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  $('lang-toggle').textContent = state.lang === 'zh' ? 'EN' : '中文';
  $('shell-toggle').textContent = state.shell === 'light' ? '🌙' : '☀️';
  if (state.themes.length) {
    const light = state.themes.filter((x) => !x.dark).length;
    const dark = state.themes.length - light;
    $('stat-total').textContent = t('stat.total', { n: state.themes.length });
    $('stat-split').textContent = t('stat.split', { l: light, d: dark });
  }
}

function renderTags() {
  const counts = new Map();
  for (const th of state.themes) {
    for (const tag of th.tags || []) counts.set(tag, (counts.get(tag) || 0) + 1);
  }
  const tags = [...counts.keys()].sort((a, b) => a.localeCompare(b));
  const bar = $('tag-bar');
  bar.replaceChildren();

  const makePill = (tag, label) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `tag-pill${state.tag === tag ? ' is-active' : ''}`;
    btn.textContent = label;
    btn.addEventListener('click', () => {
      state.tag = tag;
      renderTags();
      renderGrid();
    });
    return btn;
  };
  bar.appendChild(makePill('all', t('tag.all')));
  for (const tag of tags) bar.appendChild(makePill(tag, `#${tag} (${counts.get(tag)})`));
}

function getFilteredThemes() {
  const q = state.query.trim().toLowerCase();
  const list = state.themes.filter((th) => {
    if (state.mode === 'light' && th.dark) return false;
    if (state.mode === 'dark' && !th.dark) return false;
    if (state.tag !== 'all' && !(th.tags || []).includes(state.tag)) return false;
    if (q) {
      const hay = [th.id, th.name, th.nameEn, th.author, th.description, th.descriptionEn, ...(th.tags || [])]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (state.sort === 'name') {
    list.sort((a, b) => (state.lang === 'en' ? a.nameEn : a.name).localeCompare(state.lang === 'en' ? b.nameEn : b.name));
  } else if (state.sort === 'size') {
    list.sort((a, b) => (a.bytes || 0) - (b.bytes || 0));
  }
  return list;
}

function renderGrid() {
  const grid = $('theme-grid');
  const empty = $('empty-state');
  const list = getFilteredThemes();
  grid.replaceChildren();
  empty.hidden = list.length > 0;

  for (const th of list) {
    const p = th.preview || {};
    const title = state.lang === 'en' ? (th.nameEn || th.name) : th.name;
    const desc = state.lang === 'en' ? (th.descriptionEn || th.description) : th.description;
    const card = document.createElement('article');
    card.className = 'card';

    const shot = document.createElement('div');
    shot.className = 'mini-shot';
    shot.style.background = p.bg || th.swatch[0];
    shot.style.color = p.text || th.swatch[2];
    shot.innerHTML = `
      <div class="mini-chrome" style="background:${escapeHtml(p.chromeBg || p.bgSoft)};border-color:${escapeHtml(p.border)};color:${escapeHtml(p.textMuted)}">
        <span class="mini-dots">
          <i style="background:${escapeHtml(p.accent)}"></i>
          <i style="background:${escapeHtml(p.synFunc)}"></i>
          <i style="background:${escapeHtml(p.synString)}"></i>
        </span>
        <span>${escapeHtml(th.id)}.css</span>
      </div>
      <div class="mini-body">
        <div class="mini-h1" style="color:${escapeHtml(p.heading || p.text)}">${escapeHtml(title)}</div>
        <p class="mini-p">Markdown <strong style="color:${escapeHtml(p.heading || p.text)}">WYSIWYG</strong> · <span style="color:${escapeHtml(p.accent)}">link</span> · <code style="background:${escapeHtml(p.codeBg)};color:${escapeHtml(p.codeText)};padding:0 4px;border-radius:3px">fn()</code></p>
        <div class="mini-quote" style="border-left-color:${escapeHtml(p.quoteBar)};background:${escapeHtml(p.quoteBg)};color:${escapeHtml(p.textMuted)}">“Calm typography for focused writing.”</div>
        <div class="mini-code" style="background:${escapeHtml(p.codeBg)};border-color:${escapeHtml(p.border)}"><span style="color:${escapeHtml(p.synKeyword)}">const</span> <span style="color:${escapeHtml(p.synFunc)}">theme</span> = <span style="color:${escapeHtml(p.synString)}">"${escapeHtml(th.id)}"</span>; <span style="color:${escapeHtml(p.synComment)}">// ${escapeHtml(th.version)}</span></div>
      </div>
    `;
    shot.addEventListener('click', () => openPreview(th));

    const body = document.createElement('div');
    body.className = 'card-body';
    body.innerHTML = `
      <div class="card-title-row">
        <h3 class="card-title">${escapeHtml(title)}</h3>
        <span class="swatches" title="${escapeHtml((th.swatch || []).join(' / '))}">
          <i style="background:${escapeHtml(th.swatch?.[0] || '#fff')}"></i>
          <i style="background:${escapeHtml(th.swatch?.[1] || '#2563eb')}"></i>
          <i style="background:${escapeHtml(th.swatch?.[2] || '#222')}"></i>
        </span>
      </div>
      <p class="card-desc">${escapeHtml(desc)}</p>
      <div class="card-meta">
        <span>v${escapeHtml(th.version)}</span>
        <span>·</span>
        <span>${escapeHtml(th.author)}</span>
        <span class="chip">${th.dark ? t('mode.dark') : t('mode.light')}</span>
        ${(th.tags || []).slice(0, 2).map((tag) => `<span class="chip">#${escapeHtml(tag)}</span>`).join('')}
      </div>
    `;

    const actions = document.createElement('div');
    actions.className = 'card-actions';
    const pvBtn = document.createElement('button');
    pvBtn.type = 'button';
    pvBtn.className = 'btn btn-sm btn-primary';
    pvBtn.textContent = t('btn.preview');
    pvBtn.addEventListener('click', () => openPreview(th));

    const dlLink = document.createElement('a');
    dlLink.className = 'btn btn-sm btn-ghost';
    dlLink.href = `./${th.cssPath}`;
    dlLink.download = `${th.id}.css`;
    dlLink.textContent = t('btn.download');

    actions.append(pvBtn, dlLink);
    card.append(shot, body, actions);
    grid.appendChild(card);
  }
}

async function fetchThemeCss(th) {
  if (state.cssCache.has(th.id)) return state.cssCache.get(th.id);
  const res = await fetch(`./${th.cssPath}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const css = await res.text();
  state.cssCache.set(th.id, css);
  return css;
}

function renderPreviewArticle() {
  $('pv-article').innerHTML = SAMPLES[state.sampleLang] || SAMPLES.zh;
  $('pv-sample-toggle').textContent = state.sampleLang === 'zh' ? 'EN Sample' : '中文示例';
}

async function openPreview(th) {
  state.activeTheme = th;
  const title = state.lang === 'en' ? (th.nameEn || th.name) : th.name;
  $('pv-title').textContent = title;
  $('pv-meta').textContent = `${th.id}.css · v${th.version} · ${th.author} · ${(th.bytes / 1024).toFixed(1)} KB`;
  $('pv-mode-badge').textContent = th.dark ? t('mode.dark') : t('mode.light');
  $('pv-download').href = `./${th.cssPath}`;
  $('pv-download').download = `${th.id}.css`;
  $('pv-stage').setAttribute('data-theme', th.id);
  state.sampleLang = state.lang;
  renderPreviewArticle();
  $('preview-modal').hidden = false;

  try {
    const css = await fetchThemeCss(th);
    const scoped = css.replace(
      new RegExp(`:root\\[data-theme=["']${th.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']\\]`, 'g'),
      `#pv-stage[data-theme="${th.id}"]`,
    );
    $('live-theme-style').textContent = scoped;
  } catch {
    showToast(t('toast.loadFail'));
  }
}

function closePreview() {
  $('preview-modal').hidden = true;
  $('live-theme-style').textContent = '';
  state.activeTheme = null;
}

async function init() {
  const baseUrl = window.location.href.replace(/\/[^/]*$/, '').replace(/\/+$/, '');
  $('guide-registry-url').textContent = baseUrl;

  $('lang-toggle').addEventListener('click', () => {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    applyStaticI18n();
    renderTags();
    renderGrid();
  });

  $('shell-toggle').addEventListener('click', () => {
    state.shell = state.shell === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.shell = state.shell;
    applyStaticI18n();
  });

  $('search-input').addEventListener('input', (e) => {
    state.query = e.target.value;
    renderGrid();
  });

  $('mode-filter').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.mode = btn.dataset.mode;
    document.querySelectorAll('#mode-filter .seg-btn').forEach((el) => {
      el.classList.toggle('is-active', el === btn);
    });
    renderGrid();
  });

  $('sort-select').addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderGrid();
  });

  $('pv-close').addEventListener('click', closePreview);
  $('preview-modal').addEventListener('click', (e) => {
    if (e.target === $('preview-modal')) closePreview();
  });
  $('pv-sample-toggle').addEventListener('click', () => {
    state.sampleLang = state.sampleLang === 'zh' ? 'en' : 'zh';
    renderPreviewArticle();
  });
  $('pv-copy-css').addEventListener('click', async () => {
    if (!state.activeTheme) return;
    try {
      const css = await fetchThemeCss(state.activeTheme);
      await navigator.clipboard.writeText(css);
      showToast(t('toast.copied'));
    } catch {
      showToast(t('toast.copyFail'));
    }
  });

  $('btn-guide').addEventListener('click', () => { $('guide-modal').hidden = false; });
  $('guide-close').addEventListener('click', () => { $('guide-modal').hidden = true; });
  $('guide-modal').addEventListener('click', (e) => {
    if (e.target === $('guide-modal')) $('guide-modal').hidden = true;
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('preview-modal').hidden) closePreview();
      if (!$('guide-modal').hidden) $('guide-modal').hidden = true;
    }
  });

  applyStaticI18n();

  try {
    const res = await fetch('./registry.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    state.registry = data;
    state.themes = Array.isArray(data.themes) ? data.themes : [];
    const dt = data.generatedAt ? data.generatedAt.slice(0, 10) : '';
    $('footer-meta').textContent = `Plume Themes · ${state.themes.length} themes${dt ? ` · Updated ${dt}` : ''} · MIT License`;
    applyStaticI18n();
    renderTags();
    renderGrid();
  } catch {
    showToast(t('toast.loadFail'));
    $('empty-state').hidden = false;
  }
}

init();
