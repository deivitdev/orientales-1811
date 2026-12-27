/** Each objective on its own: the moment before it, with only the guards it is about, and how it is done. */
import { LV } from '../../src/data/levels';
import { newGame, update } from '../../src/sim/game';
import { knock } from '../../src/sim/harm';
import { passages } from '../../src/sim/map';
import { order } from '../../src/sim/orders';
import { sim } from '../../src/sim/state';
import type { Objective, Order } from '../../src/sim/types';

export const [A, B, C] = [3, 4, 5] as const, NEW = [A, B, C], ALL = LV.map((_, i) => i);
export const seconds = (n: number) => { for (let i = 0; i < n * 30 && !sim.G.over; i++) update(1 / 30) };
export const unit = (id: string) => sim.G.units.find(u => u.id === id)!, foe = (id: string) => sim.G.foes.find(f => f.id === id)!;
export const goal = (id: string) => sim.L.objs.find(o => o.id === id)!, state = (id: string) => sim.G.objs[id]!;
export const put = (u: { x: number; y: number }, x: number, y: number) => { u.x = x; u.y = y };
/** The mission with only these guards in it, and these objectives already done. */
export function quiet(mission: number, guards: string[] = [], done: string[] = []) {
  sim.dif = 1; newGame(mission); sim.G.dogs = []; sim.G.foes = sim.G.foes.filter(f => guards.includes(f.id));
  for (const id of done) state(id).done = 1; passages();
}
/** Everything that comes before an objective. */
const before = (id: string): string[] => (goal(id).need ?? []).flatMap(n => [...before(n), n]);
/** The guard an objective is about. */
export const guardOf = (o: Objective): string[] => [...o.hold != null ? [o.hold] : [], ...o.by && 'foe' in o.by && o.by.foe != null ? [o.by.foe] : [], ...o.tune?.foes ?? []].map(n => 'f' + n);
/** The guards some objective of the mission is about. */
export const neededIn = (mission: number) => [...new Set(LV[mission]!.objs.flatMap(guardOf))];
/** Whether it is fulfilled. The carts are, for the hero, once they set off. */
export const fulfilled = (id: string) => !!(state(id).done || state(id).go);
/** Longest it takes from close by. The carts have the whole road ahead of them. */
export const long = (id: string) => id === 'carts' ? 100 : 14;
export function ready(mission: number, id: string) { quiet(mission); quiet(mission, guardOf(goal(id)), before(id)); return goal(id) }

/** How each objective is meant to be fulfilled, from close by. */
export const DO: Record<string, () => void> = {
  free: () => { put(unit('n'), 29.4, 11.4); order(unit('n'), { k: 'use', obj: 'free' }) },
  corral: () => { put(unit('g'), 22.5, 18.6); order(unit('g'), { k: 'use', obj: 'corral' }) },
  drive: () => { put(unit('n'), 22.5, 18.4); order(unit('n'), { k: 'smoke', x: 22.5, y: 24.6 }) },
  plan: () => { put(unit('s'), 30.4, 27.2); put(unit('n'), 32.4, 25.6); order(unit('s'), { k: 'use', obj: 'plan' }); order(unit('n'), { k: 'smoke', x: 29.6, y: 27.6 }) },
  guns: () => { put(unit('j'), 10.6, 21.4); order(unit('j'), { k: 'use', obj: 'guns' }) },
  aide: () => { knock(foe('f12'), 'tied'); put(foe('f12'), 19.4, 34); put(unit('g'), 19.6, 34.4); order(unit('g'), { k: 'grab', foe: 'f12' }); unit('g').queue = [{ k: 'use', obj: 'aide' }] },
  powder: () => { put(unit('j'), 35, 30.4); order(unit('j'), { k: 'keg', x: 35, y: 30.4 }); unit('j').queue = [{ k: 'move', x: 35, y: 35.5, run: 1 } as unknown as Order] },
  beacon: () => { put(unit('n'), 24.5, 10.4); order(unit('n'), { k: 'smoke', x: 24.5, y: 6.6 }) },
  battery: () => { put(unit('j'), 16.4, 30.4); order(unit('j'), { k: 'keg', x: 16.4, y: 30.4 }); unit('j').queue = [{ k: 'move', x: 22, y: 30, run: 1 } as unknown as Order] },
  raft: () => { put(unit('z'), 17.5, 20.5); put(foe('f3'), 18.5, 18.6); put(foe('f6'), 15.4, 22); order(unit('z'), { k: 'song' }); put(unit('n'), 5.4, 17.5); order(unit('n'), { k: 'use', obj: 'raft' }) },
  carts: () => { put(unit('g'), 38.2, 32.8); order(unit('g'), { k: 'use', obj: 'carts' }) },
  sign: () => { put(unit('n'), 4.5, 8.5); order(unit('n'), { k: 'use', obj: 'sign' }) },
  sarge: () => { knock(foe('f0'), 'tied'); put(foe('f0'), 16.6, 19.6); put(unit('g'), 16.8, 20.2); order(unit('g'), { k: 'grab', foe: 'f0' }); unit('g').queue = [{ k: 'use', obj: 'sarge' }] },
  horses: () => { put(unit('g'), 32.5, 13); order(unit('g'), { k: 'use', obj: 'horses' }) },
  fire: () => { put(unit('n'), 13.5, 28.4); order(unit('n'), { k: 'use', obj: 'fire' }) },
  scout: () => { put(unit('s'), 9, 9.6); order(unit('s'), { k: 'heal', unit: 'scout' }) },
  key: () => { put(unit('s'), 10.6, 21.4); order(unit('s'), { k: 'drug', foe: 'f1' }) },
  gate: () => { put(unit('s'), 21.6, 18.7); put(unit('j'), 24.4, 17.4); order(unit('s'), { k: 'talk', foe: 'f0' }); order(unit('j'), { k: 'use', obj: 'gate' }) },
  bridge: () => { put(unit('j'), 33.4, 18.2); order(unit('j'), { k: 'keg', x: 33.6, y: 18.2 }); unit('j').queue = [{ k: 'move', x: 29.5, y: 21, run: 1 } as unknown as Order] },
  bell: () => { put(unit('n'), 23.5, 2); order(unit('n'), { k: 'arrow', obj: 'bell' }) },
  door: () => { put(unit('s'), 24.4, 26.2); put(unit('g'), 24.5, 31.2); order(unit('s'), { k: 'talk', foe: 'f7' }); order(unit('g'), { k: 'use', obj: 'door' }) },
  chief: () => { knock(foe('f8'), 'tied'); put(foe('f8'), 21.4, 28.3); put(unit('g'), 21.8, 28.3); order(unit('g'), { k: 'grab', foe: 'f8' }); unit('g').queue = [{ k: 'use', obj: 'chief' }] },
  arms: () => { put(unit('z'), 22, 23); put(foe('f6'), 20.5, 21); put(foe('f12'), 23.5, 21); order(unit('z'), { k: 'song' }); put(unit('j'), 21.6, 14.6); order(unit('j'), { k: 'use', obj: 'arms' }) },
  magazine: () => { put(unit('j'), 30.5, 25.6); order(unit('j'), { k: 'keg', x: 30.5, y: 25.6 }); unit('j').queue = [{ k: 'move', x: 26.6, y: 27.5, run: 1 } as unknown as Order] },
};
export const GOALS = ALL.flatMap(m => LV[m]!.objs.filter(o => !o.exit).map(o => [m, o.id] as const));
