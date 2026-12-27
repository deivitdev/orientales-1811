/**
 * Expected runs. `original` holds those of the original single-file game and never changes with the
 * rules. When a rule changes on purpose, the runs that differ go to `accepted` and take precedence.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Recording } from './scenario.ts';

export const FIXTURES = fileURLToPath(new URL('../fixtures', import.meta.url));
const text = (run: Recording) => JSON.stringify(run, null, 1) + '\n';

export function expected(name: string, dir = FIXTURES): Recording {
  const accepted = `${dir}/accepted/${name}.json`;
  return JSON.parse(readFileSync(existsSync(accepted) ? accepted : `${dir}/original/${name}.json`, 'utf8'));
}

/** Makes `run` the expected one. Returns what that means compared with the original game. */
export function accept(name: string, run: Recording, dir = FIXTURES): 'as the original' | 'changed' {
  const accepted = `${dir}/accepted/${name}.json`;
  if (text(run) === readFileSync(`${dir}/original/${name}.json`, 'utf8')) { rmSync(accepted, { force: true }); return 'as the original' }
  mkdirSync(`${dir}/accepted`, { recursive: true });
  writeFileSync(accepted, text(run));
  return 'changed';
}
