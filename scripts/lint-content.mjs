// Content lint. Run: node scripts/lint-content.mjs
// 1. Every hotspot id used in src/ exists in src/data/letters.ts.
// 2. The player's name slot is not used in levels 1-5 text.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const errors = [];
const walk = (dir) =>
  existsSync(dir)
    ? readdirSync(dir).flatMap((f) => {
        const p = join(dir, f);
        return statSync(p).isDirectory() ? walk(p) : [p];
      })
    : [];

const dataFile = 'src/data/letters.ts';
if (!existsSync(dataFile)) {
  console.log('lint-content: no data file yet, skipped');
  process.exit(0);
}
const data = readFileSync(dataFile, 'utf8');
const known = new Set(data.match(/L\d-[a-z0-9-]+/g) ?? []);

for (const file of walk('src').filter((f) => /\.(tsx?|css)$/.test(f))) {
  if (file === dataFile) continue;
  const used = readFileSync(file, 'utf8').match(/L\d-[a-z0-9-]+/g) ?? [];
  for (const id of used) {
    if (!known.has(id)) errors.push(`${file}: unknown hotspot id ${id}`);
  }
}

// The name slot may appear only in the ending templates (level 6).
for (const file of walk('src/data').filter((f) => !f.endsWith('endings.ts'))) {
  if (/\{name\}/.test(readFileSync(file, 'utf8'))) {
    errors.push(`${file}: {name} slot is allowed only in endings.ts`);
  }
}

if (errors.length) {
  console.error('lint-content FAILED\n' + errors.join('\n'));
  process.exit(1);
}
console.log(`lint-content OK (${known.size} hotspot ids)`);
