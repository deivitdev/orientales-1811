/** What a mission shows around its objectives: the light of the hour, the signal fire, boats, warships and the flag at the end. */
import { still } from '../core/dom';
import { mix3 } from '../core/math';
import { line, oval, poly } from './canvas';
import { figure } from './figures';
import { view } from './state';
import { P } from '../sim/projection';
import { spent } from '../sim/goals';
import { sim } from '../sim/state';

/** The light over the map. A mission with a dawn gets there by the time its swiftness honour runs out. */
export const light = (): number[] => sim.L.dawn ? mix3(sim.L.amb, sim.L.dawn, Math.min(1, sim.G.t / sim.L.par)) : sim.L.amb;
/** A signal beacon burns once its objective is done; any other burns until somebody puts it out. */
export const beaconLit = () => sim.L.signal ? !!sim.G.objs[sim.L.signal]!.done : !spent('beacon');

/** Where something that was blown up goes on smouldering. */
export const wrecks = () => sim.L.objs.filter(o => o.burns && sim.G.objs[o.id]!.done).map(o => [o.x!, o.y!] as const);

const won = () => !!sim.G.over?.win;
/** How far up the flag of the Thirty-Three is, from 0 (not there yet, and the other one is down) to 1. Null while the garrison's flies. */
export const raised = (): number | null => !won() ? sim.G.yielded ? 0 : null : still.matches || sim.G.endT! < 0 ? 1 : Math.min(1, .02 + (sim.G.endT || 0) / 2.4);
/** Seconds between the end of a mission that was won and its results: long enough to see what was achieved. */
export const ending = () => sim.L.raise ? 4 : sim.L.boats ? 3 : 1.4;

// how far the boats have come, from 0 to 1, and in which map
let landing = 0, seenIn: unknown = null;
const SAILING = 9;
function lighter(c: any, x: number, y: number, far: number): void {
  const bob = Math.sin(view.clock * 1.7 + x) * 1.2; c.save(); c.translate(x, y + bob); c.globalAlpha = Math.min(1, far * 5);
  oval(c, 0, 3, 44, 10, '#0e2230aa');
  poly(c, [[-42, -8], [42, -10], [32, 6], [-30, 6]], '#5b3d24'); poly(c, [[-42, -8], [42, -10], [40, -6], [-40, -4]], '#8a6238');
  for (const [k, u] of [['scout', -24], ['m', -9], ['g', 7], ['m', 23]] as const) { c.save(); c.translate(u, 8); c.beginPath(); c.rect(-14, -60, 28, 48); c.clip(); figure(c, k, 0, 0, 0); c.restore() }
  poly(c, [[-40, -5], [40, -7], [32, 6], [-30, 6]], '#6e4a2c');
  if (landing < 1) for (const u of [-18, 2, 20]) { const s = Math.sin(view.clock * 2.6) * 7; line(c, u, -8, u - 8 + s, 9, 1.8, '#c9a874') }
  c.restore();
}
function warship(c: any, x: number, y: number, a: number): void {
  c.save(); c.translate(x, y + Math.sin(view.clock * .9 + x) * 1.2); c.globalAlpha = a; oval(c, 0, 4, 52, 10, '#0e2230aa');
  poly(c, [[-48, -12], [52, -16], [40, 6], [-38, 6]], '#2b2320'); line(c, -46, -8, 50, -11.5, 2.4, '#d8c9a0'); for (const u of [-26, -10, 6, 22]) oval(c, u, -4, 2.2, 2, '#0f0c0a');
  for (const [u, h] of [[-18, 74], [16, 84]] as const) { line(c, u, -12, u, -h, 2.4, '#4d3826'); poly(c, [[u + 2, -h + 6], [u + 25, -h * .55], [u + 22, -20], [u + 2, -18]], '#cfc6b2'); poly(c, [[u - 2, -h + 12], [u - 15, -24], [u - 2, -22]], '#a9a08e') }
  line(c, 50, -15, 68, -26, 2, '#4d3826'); oval(c, -42, -17, 2.4, 2.4, '#ffd27a'); poly(c, [[-46, -34], [-28, -34], [-28, -23], [-46, -23]], '#1f7a45'); poly(c, [[-37, -33], [-30, -28.5], [-37, -24], [-44, -28.5]], '#efcb35'); line(c, -46, -36, -46, -12, 1.6, '#4d3826');
  c.restore();
}
/** Everything that floats, right over the water. */
export function afloat(c: any, dt: number): void {
  const { boats, ships } = sim.L; if (!boats && !ships) return;
  if (seenIn !== sim.M) { seenIn = sim.M; landing = 0 }
  const called = boats && sim.G.objs[boats.after]!.done; landing = called ? Math.min(1, landing + dt / (won() ? 3 : SAILING)) : 0;
  // the flotilla goes down the river, and is out of sight when the fire is lit
  if (ships && !called) ships.forEach((x, q) => { const H = sim.M.h, y = (view.clock * .32 + q * H * .55 + 14) % H, p = P(x, y); warship(c, p[0], p[1], Math.min(1, y / 3, (H - y) / 3)) });
  if (called) boats.to.forEach(([x, y], q) => { const k = 1 - (1 - landing) ** 2, p = P(1 + (x - 1) * k, y - (1 - k) * (6 - q * 3)); lighter(c, p[0], p[1], landing) });
}
