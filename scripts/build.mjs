import fs from 'node:fs';
import path from 'node:path';
import {
  DIST_DIR,
  REGISTRY_FILE,
  SITE_DIR,
  THEMES_DIR,
  loadAndValidateThemes,
} from './lib.mjs';

const { themes, errors } = loadAndValidateThemes();

if (errors.length > 0) {
  console.error(`\n[build] Validation failed (${errors.length} error(s)):`);
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

const registry = {
  schemaVersion: 1,
  repo: 'LeftAndBlue/plume-themes',
  galleryUrl: 'https://leftandblue.github.io/plume-themes/',
  generatedAt: new Date().toISOString(),
  themes,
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

for (const theme of themes) {
  const name = path.basename(theme.cssPath);
  fs.copyFileSync(path.join(THEMES_DIR, name), path.join(DIST_DIR, 'themes', name));
}

const lightCount = themes.filter((t) => !t.dark).length;
const darkCount = themes.filter((t) => t.dark).length;
console.log(
  `[build] OK — wrote registry.json and dist/ (${themes.length} themes: ${lightCount} light, ${darkCount} dark).`,
);
