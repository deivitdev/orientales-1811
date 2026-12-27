/** The modules under src/sim, behind the interface that the parity driver uses. */
import { installDeterministicMath } from '../support/deterministic-math.ts';
import type { Engine } from './scenario.ts';

export async function refactoredEngine(): Promise<Engine> {
  // src/core/math keeps a reference to Math.hypot, so this has to come before the first import
  installDeterministicMath(Math);
  const { sim, session } = await import('../../src/sim/state');
  const { connectHost } = await import('../../src/sim/host');
  const { tr } = await import('../../src/core/i18n');
  const { newGame, update } = await import('../../src/sim/game');
  const { order, runPlan } = await import('../../src/sim/orders');
  const { useItem, give, dropItem } = await import('../../src/sim/inventory');
  const { dropBody, TOO_LATE } = await import('../../src/sim/units');
  const { noise } = await import('../../src/sim/alert');
  // the missions as they were recorded, with their starting supplies
  const { LV } = await import('../../src/data/levels'), { ORIGINAL } = await import('./levels-original.ts');
  LV.splice(0, ORIGINAL.length, ...ORIGINAL);
  const messages: string[] = [];
  // The original game broke off its step here with an error, when two heroes went for the same box. That is fixed, but it is in three of
  // the recordings: failing at the same point keeps them comparable from there on.
  connectHost({ message: text => { if (text === TOO_LATE) throw new TypeError('as in the original'); messages.push(tr(text)) } });
  session.mode = null; session.planning = false;
  return {
    get G() { return sim.G }, get L() { return sim.L }, get M() { return sim.M }, get mode() { return session.mode },
    newGame, update, order, runPlan, useItem, give, dropItem, dropBody, noise,
    setDifficulty(v: number) { sim.dif = v }, setPlanning(v: boolean) { session.planning = v }, clearMode() { session.mode = null },
    takeEvents() { const e = sim.events; sim.events = []; return e },
    takeMessages: () => messages.splice(0),
    setRandom(f: () => number) { Math.random = f },
  } as Engine;
}
