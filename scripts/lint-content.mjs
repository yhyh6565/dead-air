// Content lint. Run: node scripts/lint-content.mjs  (also part of `npm test`)
// The rules live in tests/content/content.test.ts so they can import the TypeScript data directly.
import { spawnSync } from 'node:child_process';

const r = spawnSync('npx', ['vitest', 'run', 'tests/content'], { stdio: 'inherit' });
process.exit(r.status ?? 1);
