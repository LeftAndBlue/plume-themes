import fs from 'node:fs';
import path from 'node:path';
import {
  DIST_DIR,
  REGISTRY_FILE,
  SITE_DIR,
  THEMES_DIR,
  buildThemesPreviewBundle,
  loadAndValidateThemes,
} from './lib.mjs';

const STATS_URL =
  'https://data.jsdelivr.com/v1/stats/packages/gh/LeftAndBlue/plume-themes@main/files?period=year';

async function fetchDownloadStats() {
  const map = new Map();
  if (process.env.PLUME_OFFLINE === '1') return map;
  try {
    const res = await fetch(STATS_URL, {
      headers: { 'User-Agent': 'Plume-Themes-Build/1.0' },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return map;
    const files = await res.json();
    if (!Array.isArray(files)) return map;
    for (const item of files) {
      const name = String(item?.name || '').replace(/^\/+/, '');
      const hits = Number(item?.hits?.total || 0);
      if (name.startsWith('themes/') && name.endsWith('.css') && hits > 0) {
        map.set(name, hits);
      }
    }
  } catch {
    /* 离线或统计接口暂不可用时静默回退为 0 */
  }
  return map;
}

const { themes, errors } = loadAndValidateThemes();

if (errors.length > 0) {
  console.error(`\n[build] Validation failed (${errors.length} error(s)):`);
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

const statsMap = await fetchDownloadStats();
const enrichedThemes = themes.map((th) => ({
  ...th,
  downloads: statsMap.get(th.cssPath) || 0,
}));

const registry = {
  schemaVersion: 1,
  repo: 'LeftAndBlue/plume-themes',
  galleryUrl: 'https://leftandblue.github.io/plume-themes/',
  generatedAt: new Date().toISOString(),
  themes: enrichedThemes,
};

const registryJson = JSON.stringify(registry, null, 2) + '\n';
fs.writeFileSync(REGISTRY_FILE, registryJson, 'utf8');

fs.rmSync(DIST_DIR, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST_DIR, 'themes'), { recursive: true });

fs.writeFileSync(path.join(DIST_DIR, 'registry.json'), registryJson, 'utf8');
fs.writeFileSync(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');

for (const file of fs.readdirSync(SITE_DIR)) {
  const src = path.join(SITE_DIR, file);
  if (fs.statSync(src).isFile()) {
    fs.copyFileSync(src, path.join(DIST_DIR, file));
  }
}

for (const theme of enrichedThemes) {
  const name = path.basename(theme.cssPath);
  fs.copyFileSync(path.join(THEMES_DIR, name), path.join(DIST_DIR, 'themes', name));
}

const previewBundle = buildThemesPreviewBundle(enrichedThemes, THEMES_DIR);
const previewBundleBytes = Buffer.byteLength(previewBundle, 'utf8');
fs.writeFileSync(path.join(DIST_DIR, 'themes-preview.css'), previewBundle, 'utf8');

const lightCount = enrichedThemes.filter((t) => !t.dark).length;
const darkCount = enrichedThemes.filter((t) => t.dark).length;
console.log(
  `[build] OK — wrote registry.json and dist/ (${enrichedThemes.length} themes: ${lightCount} light, ${darkCount} dark; themes-preview.css: ${(previewBundleBytes / 1024).toFixed(1)} KB).`,
);
