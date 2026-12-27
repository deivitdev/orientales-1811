/** Kegs with a long fuse: time to get away, or for a guard to find them and put them out. */
import { hyp } from '../core/math';
import { FUSE } from '../data/tuning';
import { suspect } from './alert';
import { say } from './host';
import { los } from './path';
import { fx, isBoss } from './rules';
import { sim } from './state';
import { sees } from './vision';

export function fuses(dt: number): void {
  for (const k of sim.G.kegs) {
    if (!k.long) continue;
    const able = sim.G.foes.filter(f => !f.down && f.st !== 'att' && !f.talk && !f.tune && !f.help && f.hold <= 0 && !(f.flee! > 0) && !isBoss(f));
    for (const f of able) if ((f.st === 'patrol' || f.st === 'back') && sees(f, k.x, k.y, 0)) suspect(f, k.x, k.y, 0, 3);
    const by = able.find(f => hyp(f.x - k.x, f.y - k.y) < FUSE.reach && f.st !== 'patrol' && los(f.x, f.y, k.x, k.y)); k.cut = by ? (k.cut ?? 0) + dt : 0;
    if (by && k.cut >= FUSE.cut) {
      sim.G.kegs = sim.G.kegs.filter(q => q !== k); sim.G.loot.push({ id: `b${sim.G.loot.length}k`, ty: 'crate', x: k.x, y: k.y, items: ['powder'] });
      fx('snip', { x: k.x, y: k.y }); say(['A guard found the keg and put the fuse out. The powder is still there', 'Un guardia encontró el barril y apagó la mecha. La pólvora sigue ahí'], 1); suspect(by, by.x, by.y, 1, 4);
    }
  }
}
