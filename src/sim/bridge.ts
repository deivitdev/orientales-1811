/** What a change of the map means for whoever is on it or on the way across. */
import type { Mover, Point } from './types';
import { hyp } from '../core/math';
import { host } from './host';
import { can, clear, findPath } from './path';
import { sim } from './state';

/** The nearest place to stand on. */
function bank(x: number, y: number): Point {
  let best: Point = [x, y], d = Infinity;
  for (let j = 0; j < sim.M.h; j++) for (let i = 0; i < sim.M.w; i++) { const q = hyp(i + .5 - x, j + .5 - y); if (q < d && can(i, j)) { d = q; best = [i + .5, j + .5] } }
  return best;
}
const crosses = (e: Mover, swims: boolean) => { let x = e.x, y = e.y; return e.path.some(([a, b]) => { const no = !clear(x, y, a, b, swims); x = a; y = b; return no }) };
/** After a bridge falls: who was on it is swept to the nearest bank, and whoever was going to cross looks for another way. */
export function settle(): void {
  const wet = (e: { x: number; y: number }) => sim.M.at(Math.floor(e.x), Math.floor(e.y)) === '~';
  const { units, foes, dogs, loot } = sim.G;
  for (const u of units) if (!u.gone && u.k !== 'n' && wet(u)) { [u.x, u.y] = bank(u.x, u.y); host.forget(u.id) }
  for (const f of foes) if (!f.carried && wet(f)) { [f.x, f.y] = bank(f.x, f.y); host.forget(f.id) }
  for (const d of dogs) if (wet(d)) { [d.x, d.y] = bank(d.x, d.y); host.forget(d.id) }
  for (const b of loot) if (wet(b)) [b.x, b.y] = bank(b.x, b.y);
  for (const e of [...units, ...foes, ...dogs] as (Mover & { k?: string })[]) if (e.path.length && crosses(e, e.k === 'n')) { const [x, y] = e.path[e.path.length - 1]!; e.path = findPath(e.x, e.y, x, y, e.k === 'n') }
}
