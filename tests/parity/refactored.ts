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
  const { dropBody } = await import('../../src/sim/units');
  const { noise } = await import('../../src/sim/alert');
  const messages: string[] = [];
  connectHost({ message: text => messages.push(tr(text)) });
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
