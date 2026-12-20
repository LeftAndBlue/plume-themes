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
