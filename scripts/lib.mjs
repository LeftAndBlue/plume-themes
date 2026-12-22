import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..');
export const THEMES_DIR = path.join(ROOT_DIR, 'themes');
export const SITE_DIR = path.join(ROOT_DIR, 'site');
export const DIST_DIR = path.join(ROOT_DIR, 'dist');
export const REGISTRY_FILE = path.join(ROOT_DIR, 'registry.json');

export const MAX_THEME_CSS_BYTES = 512 * 1024;
export const THEME_ID_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/;

export const RESERVED_THEME_IDS = new Set([
  'white',
  'sepia',
  'vue',
  'night',
  'github',
  'newsprint',
  'pixyll',
  'gothic',
  'lapis',
  'orangeheart',
  'solarized',
  'drake',
  'nord',
  'onedark',
  'base',
]);

export const REQUIRED_META_KEYS = ['name', 'author', 'version', 'base', 'dark', 'description'];
export const REQUIRED_CSS_VARS = [
  '--bg',
  '--bg-soft',
  '--chrome-bg',
  '--text',
  '--heading',
  '--accent',
  '--border',
  '--code-bg',
  '--quote-bar',
  '--syn-keyword',
];

export function parseHeaderMeta(cssText) {
  const m = /\/\*\s*@plume-theme\b([\s\S]*?)\*\//i.exec(String(cssText || ''));
  if (!m) return { hasHeader: false, meta: {} };
  const meta = {};
  for (const rawLine of m[1].split(/\r?\n/)) {
    const line = rawLine.replace(/^\s*\*?\s?/, '').trim();
    const kv = /^([a-z0-9_-]+)\s*:\s*(.+)$/i.exec(line);
    if (!kv) continue;
    meta[kv[1].toLowerCase()] = kv[2].trim();
  }
  return { hasHeader: true, meta };
}

export function parseCssVars(cssText) {
  const stripped = String(cssText || '').replace(/\/\*[\s\S]*?\*\//g, '');
  const anyVars = {};
  const rootVars = {};
  const blockRe = /([^{}]+)\{([^{}]*)\}/g;
  let match;
  while ((match = blockRe.exec(stripped)) !== null) {
    const selector = match[1].trim();
    const body = match[2];
    const isRoot = selector.includes(':root') || selector === 'html' || selector === 'body';
    const declRe = /(--[a-z0-9-]+)\s*:\s*([^;]+);?/gi;
    let d;
    while ((d = declRe.exec(body)) !== null) {
      const key = d[1].trim();
      const val = d[2].trim();
      if (!val) continue;
      anyVars[key] = val;
      if (isRoot) rootVars[key] = val;
    }
  }
  return { ...anyVars, ...rootVars };
}

export function parseTags(raw) {
  if (!raw) return [];
  return String(raw)
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .filter((v, i, arr) => arr.indexOf(v) === i);
}

export function isDarkHexOrDefault(colorStr, fallback) {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(colorStr || '').trim());
  if (!hex) return fallback;
  const h = hex[1].length === 3
    ? hex[1].split('').map((c) => c + c).join('')
    : hex[1];
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.42;
}

export function loadAndValidateThemes(dir = THEMES_DIR) {
  const errors = [];
  const themes = [];

  if (!fs.existsSync(dir)) {
    return { themes: [], errors: [`Themes directory not found: ${dir}`] };
  }

  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.css'))
    .sort((a, b) => a.localeCompare(b));

  if (files.length === 0) {
    errors.push(`No .css theme files found in ${dir}`);
  }

  for (const file of files) {
    const filePath = path.join(dir, file);
    const id = file.slice(0, -4);
    const fileErrors = [];

    if (!THEME_ID_RE.test(id)) {
      fileErrors.push(`Invalid theme ID "${id}" (must match ${THEME_ID_RE})`);
    }
    if (RESERVED_THEME_IDS.has(id)) {
      fileErrors.push(`Theme ID "${id}" conflicts with a reserved/built-in Plume theme ID`);
    }

    const buf = fs.readFileSync(filePath);
    if (buf.length === 0) {
      fileErrors.push('CSS file is empty');
    }
    if (buf.length > MAX_THEME_CSS_BYTES) {
      fileErrors.push(`CSS file exceeds ${MAX_THEME_CSS_BYTES} bytes (${buf.length} bytes)`);
    }

    const css = buf.toString('utf8');
    const { hasHeader, meta } = parseHeaderMeta(css);
    if (!hasHeader) {
      fileErrors.push('Missing /* @plume-theme ... */ metadata header');
    } else {
      for (const key of REQUIRED_META_KEYS) {
        if (!meta[key]) fileErrors.push(`Missing required header field: ${key}`);
      }
      if (meta.base && !RESERVED_THEME_IDS.has(meta.base)) {
        fileErrors.push(`Invalid base theme "${meta.base}"`);
      }
      if (meta.base === 'base') {
        fileErrors.push('Header field "base" must be a built-in theme ID (e.g. white or night), not "base"');
      }
      if (meta.dark && !['true', 'false'].includes(meta.dark.toLowerCase())) {
        fileErrors.push(`Header field "dark" must be "true" or "false", got "${meta.dark}"`);
      }
      if (meta.version && !/^\d+\.\d+\.\d+(-[a-z0-9.-]+)?$/i.test(meta.version)) {
        fileErrors.push(`Header field "version" must be valid semver (e.g. 1.0.0), got "${meta.version}"`);
      }
    }

    const selRe = new RegExp(`:root\\[data-theme=["']${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']\\]`);
    if (!selRe.test(css)) {
      fileErrors.push(`Missing required selector :root[data-theme="${id}"]`);
    }

    const vars = parseCssVars(css);
    for (const v of REQUIRED_CSS_VARS) {
      if (!vars[v]) fileErrors.push(`Missing required CSS variable: ${v}`);
    }

    if (fileErrors.length > 0) {
      errors.push(...fileErrors.map((msg) => `[${file}] ${msg}`));
      continue;
    }

    const dark = meta.dark.toLowerCase() === 'true';
    const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
    const bg = vars['--bg'];
    const accent = vars['--accent'];
    const text = vars['--text'];

    themes.push({
      id,
      name: meta.name,
      nameEn: meta['name-en'] || meta.name,
      author: meta.author,
      version: meta.version,
      base: meta.base,
      dark,
      tags: parseTags(meta.tags),
      description: meta.description,
      descriptionEn: meta['description-en'] || meta.description,
      license: meta.license || 'MIT',
      cssPath: `themes/${file}`,
      bytes: buf.length,
      sha256,
      swatch: [bg, accent, text],
      preview: {
        bg: vars['--bg'],
        bgSoft: vars['--bg-soft'] || vars['--bg'],
        chromeBg: vars['--chrome-bg'] || vars['--bg-soft'] || vars['--bg'],
        chromeText: vars['--chrome-text'] || vars['--text-muted'] || vars['--text'],
        text: vars['--text'],
        textMuted: vars['--text-muted'] || vars['--text'],
        heading: vars['--heading'] || vars['--text'],
        accent: vars['--accent'],
        border: vars['--border'],
        codeBg: vars['--code-bg'],
        codeText: vars['--code-text'] || vars['--accent'],
        fenceBg: vars['--fence-bg'] || vars['--code-bg'],
        fenceBorder: vars['--fence-border'] || vars['--code-border'] || vars['--border'],
        fenceText: vars['--fence-text'] || vars['--syn-name'] || vars['--text'],
        quoteBar: vars['--quote-bar'] || vars['--accent'],
        quoteBg: vars['--quote-bg'] || vars['--bg-soft'] || vars['--bg'],
        markBg: vars['--mark-bg'] || 'rgba(255, 226, 120, 0.35)',
        synKeyword: vars['--syn-keyword'],
        synFunc: vars['--syn-func'] || vars['--accent'],
        synString: vars['--syn-string'] || vars['--text'],
        synComment: vars['--syn-comment'] || vars['--text-muted'] || vars['--text'],
        serif: String(vars['--font-body'] || '').includes('serif'),
        h1Align: vars['--h1-align'] === 'center' ? 'center' : 'left',
      },
      // Warn sanity if dark mismatch? Keep non-blocking
      _computedDark: isDarkHexOrDefault(bg, dark),
    });
  }

  return {
    themes: themes
      .sort((a, b) => Number(a.dark) - Number(b.dark) || a.id.localeCompare(b.id))
      .map(({ _computedDark, ...rest }) => rest),
    errors,
  };
}

export const BASE_THEME_CSS_VARS = {
  white: {
    '--font-body': 'var(--font-sans)',
    '--font-heading': 'var(--font-body)',
    '--h1-align': 'left',
    '--bg': '#ffffff',
    '--bg-soft': '#f4f6f8',
    '--chrome-bg': '#f3f5f8',
    '--chrome-hover': '#e7ebf2',
    '--chrome-active': '#dce2ec',
    '--chrome-border': '#e2e7ef',
    '--chrome-text': '#2c3440',
    '--chrome-text-muted': '#57606a',
    '--chrome-text-faint': '#8c959f',
    '--text': '#2c3440',
    '--text-muted': '#57606a',
    '--text-faint': '#8c959f',
    '--heading': '#11161d',
    '--strong': '#0f141a',
    '--border': '#e4e9f0',
    '--border-strong': '#d3dae3',
    '--hover-bg': '#eef1f5',
    '--active-bg': '#e3e8ef',
    '--accent': '#2563eb',
    '--accent-soft': 'rgba(37, 99, 235, 0.1)',
    '--accent-underline': 'rgba(37, 99, 235, 0.35)',
    '--sel-bg': 'rgba(37, 99, 235, 0.18)',
    '--caret': '#2563eb',
    '--match-bg': '#ffeea8',
    '--match-border': '#e5c352',
    '--match-bg-strong': '#ffd76e',
    '--code-bg': '#f5f7fa',
    '--code-text': '#9e2a62',
    '--code-border': '#e7eaf0',
    '--fence-bg': '#f6f8fb',
    '--fence-border': '#e4e9f0',
    '--fence-text': '#2f3440',
    '--fence-gutter': '#8c959f',
    '--fence-radius': '8px',
    '--fence-shadow': 'none',
    '--chip-bg': '#f1f3f6',
    '--quote-bar': '#cfd8e5',
    '--quote-text': '#5d6b7e',
    '--quote-bg': '#fafbfd',
    '--callout-note': '#2563eb',
    '--callout-tip': '#1a9b5c',
    '--callout-important': '#7c4dff',
    '--callout-warning': '#d4880f',
    '--callout-caution': '#c0392b',
    '--frontmatter-bg': '#f6f8fb',
    '--frontmatter-border': '#e4e9f0',
    '--frontmatter-text': '#57606a',
    '--toc-bg': '#fafbfd',
    '--toc-border': '#dce3ec',
    '--footnote-bg': '#f8fafc',
    '--footnote-border': '#e4e9f0',
    '--footnote-text': '#57606a',
    '--table-head-bg': '#f7f9fb',
    '--table-zebra': '#fcfcfd',
    '--checkbox-border': '#c3cbd7',
    '--list-marker': '#5472a8',
    '--img-radius': '8px',
    '--img-shadow': '0 4px 18px rgba(15, 23, 42, 0.06)',
    '--panel-bg': '#ffffff',
    '--btn-bg': '#f5f6f8',
    '--scrollbar': '#dfe3e9',
    '--scrollbar-hover': '#c8cfd8',
    '--mark-bg': '#fff3a8',
    '--danger': '#c0392b',
    '--danger-soft': '#fdecea',
    '--syn-keyword': '#a626a4',
    '--syn-name': '#2f3440',
    '--syn-func': '#4078f2',
    '--syn-const': '#986801',
    '--syn-type': '#c18401',
    '--syn-op': '#0184bc',
    '--syn-comment': '#9aa1ad',
    '--syn-string': '#50a14f',
    '--syn-invalid': '#e45649',
  },
  night: {
    '--font-body': 'var(--font-sans)',
    '--font-heading': 'var(--font-body)',
    '--h1-align': 'left',
    '--bg': '#1c2028',
    '--bg-soft': '#161920',
    '--chrome-bg': '#101318',
    '--chrome-hover': '#1c212b',
    '--chrome-active': '#262c38',
    '--chrome-border': '#343b4a',
    '--chrome-text': '#c9d1d9',
    '--chrome-text-muted': '#8b949e',
    '--chrome-text-faint': '#5c6570',
    '--text': '#c9d1d9',
    '--text-muted': '#8b949e',
    '--text-faint': '#586069',
    '--heading': '#f0f6fc',
    '--strong': '#ffffff',
    '--border': '#2c3340',
    '--border-strong': '#3a4252',
    '--hover-bg': '#232833',
    '--active-bg': '#2b313d',
    '--accent': '#58a6ff',
    '--accent-soft': 'rgba(88, 166, 255, 0.14)',
    '--accent-underline': 'rgba(88, 166, 255, 0.4)',
    '--sel-bg': 'rgba(88, 166, 255, 0.24)',
    '--caret': '#58a6ff',
    '--match-bg': '#5a4a1a',
    '--match-border': '#a8873a',
    '--match-bg-strong': '#7d6420',
    '--code-bg': '#1e2128',
    '--code-text': '#ff7b72',
    '--code-border': '#2b303b',
    '--fence-bg': '#151820',
    '--fence-border': '#282f3c',
    '--fence-text': '#d5dae3',
    '--fence-gutter': '#687283',
    '--fence-radius': '8px',
    '--fence-shadow': '0 4px 16px rgba(0, 0, 0, 0.24)',
    '--chip-bg': '#262c37',
    '--quote-bar': '#3d4655',
    '--quote-text': '#a3adbd',
    '--quote-bg': '#1e222b',
    '--callout-note': '#58a6ff',
    '--callout-tip': '#3fb950',
    '--callout-important': '#a371f7',
    '--callout-warning': '#d29922',
    '--callout-caution': '#f85149',
    '--frontmatter-bg': '#161920',
    '--frontmatter-border': '#2c3340',
    '--frontmatter-text': '#8b949e',
    '--toc-bg': '#181c24',
    '--toc-border': '#2c3340',
    '--footnote-bg': '#161920',
    '--footnote-border': '#2c3340',
    '--footnote-text': '#8b949e',
    '--table-head-bg': '#222833',
    '--table-zebra': '#1d222b',
    '--checkbox-border': '#4a5262',
    '--list-marker': '#6caeff',
    '--img-radius': '8px',
    '--img-shadow': '0 6px 22px rgba(0, 0, 0, 0.34)',
    '--panel-bg': '#20232a',
    '--btn-bg': '#262c37',
    '--scrollbar': '#333a47',
    '--scrollbar-hover': '#414a5a',
    '--mark-bg': 'rgba(255, 214, 90, 0.28)',
    '--danger': '#ff8a7a',
    '--danger-soft': '#3a2020',
    '--syn-keyword': '#c678dd',
    '--syn-name': '#d5dae3',
    '--syn-func': '#61afef',
    '--syn-const': '#d19a66',
    '--syn-type': '#e5c07b',
    '--syn-op': '#56b6c2',
    '--syn-comment': '#6b7484',
    '--syn-string': '#98c379',
    '--syn-invalid': '#f07a6a',
  },
};

export function scopeThemeCss(cssText, id, scopeSelector = '.plume-scope') {
  const escapedId = String(id || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rootRe = new RegExp(`:root\\[data-theme=["']${escapedId}["']\\]`, 'g');
  return String(cssText || '')
    .replace(/<\/style/gi, '<\\/style')
    .replace(rootRe, `${scopeSelector}[data-theme="${id}"]`);
}

function serializeVarBlock(selector, vars) {
  const lines = Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`);
  return `${selector} {\n${lines.join('\n')}\n}`;
}

export function buildThemesPreviewBundle(themes, themesDir = THEMES_DIR) {
  const parts = [
    '/* Auto-generated by scripts/build.mjs — Plume high-fidelity theme preview bundle */',
    serializeVarBlock('.plume-scope[data-base="white"]', BASE_THEME_CSS_VARS.white),
    serializeVarBlock('.plume-scope[data-base="night"]', BASE_THEME_CSS_VARS.night),
    `.plume-scope {\n  --_paper-text: var(--text);\n  --_paper-text-muted: var(--text-muted);\n  --_paper-text-faint: var(--text-faint);\n  --_paper-syn-name: var(--syn-name);\n}`,
  ];

  for (const th of themes) {
    const filePath = path.join(themesDir, path.basename(th.cssPath));
    const rawCss = fs.readFileSync(filePath, 'utf8');
    parts.push(`/* --- theme: ${th.id} --- */`);
    parts.push(scopeThemeCss(rawCss, th.id, '.plume-scope').trim());
  }

  return parts.join('\n\n') + '\n';
}
