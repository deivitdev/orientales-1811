/** Ñandú's smoke arrow: nobody sees through the cloud, and when it clears the guards nearby come to look. It never raises the alarm. */
import { hyp } from '../core/math';
import { CLOUD } from '../data/tuning';
import { suspect } from './alert';
import { say } from './host';
import { isBoss } from './rules';
import { sim } from './state';


/** Whether smoke hides b from somebody standing at a. */
export function veiled(ax: number, ay: number, bx: number, by: number): boolean {
  const { smoke } = sim.G; if (!smoke?.length) return false;
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; if (l < CLOUD.arm ** 2) return false;
  return smoke.some(s => { const t = Math.max(0, Math.min(1, ((s.x - ax) * dx + (s.y - ay) * dy) / l)); return hyp(ax + dx * t - s.x, ay + dy * t - s.y) < CLOUD.r });
}
/** Whether a place is inside a cloud. */
export const smoky = (x: number, y: number): boolean => !!sim.G.smoke?.some(s => hyp(s.x - x, s.y - y) < CLOUD.r);

export function release(x: number, y: number): void { (sim.G.smoke ??= []).push({ x, y, t: CLOUD.t }) }
export function smokes(dt: number): void {
  if (!sim.G.smoke?.length) return;
  for (const s of sim.G.smoke) s.t -= dt;
  const over = sim.G.smoke.filter(s => s.t <= 0); sim.G.smoke = sim.G.smoke.filter(s => s.t > 0);
  for (const s of over) {
    const near = sim.G.foes.filter(f => !f.down && f.st !== 'att' && !f.talk && !f.tune && !f.help && !(f.flee! > 0) && !isBoss(f) && hyp(f.x - s.x, f.y - s.y) < CLOUD.stir);
    near.forEach((f, q) => { const a = q * 2.4, d = q ? 1.6 : 0; suspect(f, s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, 0, 3) });
    if (near.length && !sim.G.yielded) say(['The smoke clears, and the guards come to look', 'El humo se va y los guardias vienen a mirar']);
  }
}
