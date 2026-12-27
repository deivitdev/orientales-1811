/**
 * The simulation must behave exactly as recorded: like the original single-file game, except for
 * the changes accepted on purpose (see golden.ts and the README).
 */
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { accept, expected } from './golden.ts';
import { refactoredEngine } from './refactored.ts';
import { play, SCENARIOS, type Recording } from './scenario.ts';

const { random } = Math;
afterEach(() => { Math.random = random });

describe('the simulation behaves as recorded', () => {
  it.each(SCENARIOS)('$name', async s => {
    const run = play(await refactoredEngine(), s), want = expected(s.name);
    // the readable parts first: they say much more than a hash when something differs
    expect(run.end).toEqual(want.end);
    expect(run.messages).toEqual(want.messages);
    expect(run.trace).toEqual(want.trace);
    expect(run).toEqual(want);
  }, 60_000);
});

describe('the harness notices small changes', () => {
  const scenario = SCENARIOS.find(s => s.name === 'm1-bot-normal')!;
  // compared with a run of the same rules, so it means the same after a deliberate change
  let same: string[];
  beforeAll(async () => { same = play(await refactoredEngine(), scenario).hashes });

  it('but not when nothing changed', async () => {
    expect(play(await refactoredEngine(), scenario).hashes).toEqual(same);
  }, 60_000);

  it('in what guards can see', async () => {
    const e = await refactoredEngine(), { DIF } = await import('../../src/data/difficulty'), was = DIF[1]!.r;
    DIF[1]!.r = was + .02;
    try { expect(play(e, scenario).hashes).not.toEqual(same) } finally { DIF[1]!.r = was }
  }, 60_000);

  it('in how fast heroes walk', async () => {
    const e = await refactoredEngine(), { SPEED } = await import('../../src/data/skills'), was = SPEED.walk;
    SPEED.walk = was + .001;
    try { expect(play(e, scenario).hashes).not.toEqual(same) } finally { SPEED.walk = was }
  }, 60_000);

  it('in the number of random draws', async () => {
    const e = await refactoredEngine(), setRandom = e.setRandom.bind(e);
    const altered: typeof e = Object.create(e, { setRandom: { value: (f: () => number) => { f(); setRandom(f) } } });
    expect(play(altered, scenario).hashes).not.toEqual(same);
  }, 60_000);
});

describe('accepting a change of the rules', () => {
  const run = (t: number): Recording => ({ start: 'a', hashes: [`${t}`], trace: [], messages: [], events: {}, end: { t, over: null, kills: 0, tied: 0, alarms: 0 } });
  it('leaves the original alone, and goes away when the rules are like the original again', () => {
    const dir = mkdtempSync(join(tmpdir(), 'orientales-'));
    try {
      mkdirSync(`${dir}/original`); writeFileSync(`${dir}/original/x.json`, JSON.stringify(run(1), null, 1) + '\n');
      expect(expected('x', dir)).toEqual(run(1));
      expect(accept('x', run(2), dir)).toBe('changed');
      expect(expected('x', dir)).toEqual(run(2));
      expect(accept('x', run(1), dir)).toBe('as the original');
      expect(expected('x', dir)).toEqual(run(1));
      expect(readdirSync(`${dir}/accepted`)).toEqual([]);
    } finally { rmSync(dir, { recursive: true }) }
  });
});
