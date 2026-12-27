/**
 * Records the golden runs from the original single-file game. For a change of the rules, use accept.ts instead.
 * Usage: npm run original:record (needs the git history; only when the scenarios themselves change).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { legacyEngine } from './legacy.ts';
import { play, SCENARIOS } from './scenario.ts';

const root = fileURLToPath(new URL('../..', import.meta.url)), out = `${root}/tests/fixtures/original`;
mkdirSync(out, { recursive: true });
for (const s of SCENARIOS) {
  const run = play(legacyEngine(root), s);
  writeFileSync(`${out}/${s.name}.json`, JSON.stringify(run, null, 1) + '\n');
  console.log(s.name, run.hashes.length + ' s', JSON.stringify(run.end), JSON.stringify(run.events));
}
