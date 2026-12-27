/** An open field with nobody in it but the heroes of a mission, so that every distance is easy to follow. */
import { newGame, update } from '../../src/sim/game';
import { sim } from '../../src/sim/state';
import { mkFoe } from '../../src/sim/spawn';
import type { Foe, Unit } from '../../src/sim/types';

const SIZE = 48;
export function field(mission: number): void {
  sim.dif = 1; newGame(mission);
  Object.assign(sim.M, { w: SIZE, h: SIZE, t: [...'.'.repeat(SIZE * SIZE)], st: [] });
  Object.assign(sim.G, { foes: [], dogs: [], haz: [], bld: [], loot: [], units: sim.G.units.filter(u => !u.npc) });
  sim.G.units.forEach((u, q) => { u.x = 2.5 + q; u.y = 46.5 });
}
export const wall = (x: number, y: number) => { sim.M.t[y * SIZE + x] = '#' };
/** A guard who stands still, looking at an angle. */
export function guard(id: string, x: number, y: number, ang = 0, ty: 's' | 'o' = 's'): Foe { const f = mkFoe(id, ty, [[x, y, 9999, ang]]); f.ang = ang; sim.G.foes.push(f); return f }
export const hero = (k: string, x?: number, y?: number): Unit => { const u = sim.G.units.find(u => u.id === k)!; if (x != null) { u.x = x; u.y = y! } return u };
export const run = (seconds: number, each?: () => void): void => { for (let i = 0; i < Math.round(seconds * 30) && !sim.G.over; i++) { update(1 / 30); each?.() } };
/** Runs until something happens, and says how long it took. */
export function until(what: () => unknown, limit = 60): number { let t = 0; while (!what() && t < limit && !sim.G.over) { update(1 / 30); t += 1 / 30 } return t }
/** As if the game had been kept in the browser and opened again. */
export const reopen = (): void => { sim.G = JSON.parse(JSON.stringify(sim.G)) };
export function seeded(seed: number): () => number { return () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
