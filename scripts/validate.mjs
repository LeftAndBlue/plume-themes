import { loadAndValidateThemes } from './lib.mjs';

const { themes, errors } = loadAndValidateThemes();

if (errors.length > 0) {
  console.error(`\n[validate] FAILED (${errors.length} error(s)):`);
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

const lightCount = themes.filter((t) => !t.dark).length;
const darkCount = themes.filter((t) => t.dark).length;
console.log(`[validate] OK — ${themes.length} themes valid (${lightCount} light, ${darkCount} dark).`);
