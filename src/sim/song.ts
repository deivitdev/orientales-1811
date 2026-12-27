/** Zorzal's song: while he plays, soldiers and officers who are free come and listen, with their eyes on him. Named commanders and their escorts do not. */
import type { Foe, Unit } from './types';
import type { Text } from '../core/i18n';
import { adiff, hyp } from '../core/math';
import { SONG } from '../data/tuning';
import { say } from './host';
import { findPath, walk } from './path';
import { foeById, fx, unit } from './rules';
import { sim } from './state';

/** How far from him they stop. */
const RING = 1.7;

/** Why he cannot play now, or null. */
export function cannotPlay(u: Unit): Text | null {
  if (u.song! > 0) return null;
  if (u.rest! > 0) return ['He has to rest his fingers', 'Tiene que descansar los dedos'];
  if (sim.G.alarm > 0) return ['Nobody listens during an alarm', 'En plena alarma nadie escucha'];
  if (u.blown > 0 || sim.G.foes.some(f => !f.down && (f.st === 'att' || f.met > .35) && hyp(f.tx - u.x, f.ty2 - u.y) < .5)) return ['They have already noticed him: get him out of sight first', 'Ya se fijaron en él: primero que se esconda'];
  return null;
}
export function startSong(u: Unit): void {
  const no = cannotPlay(u); if (no) { say(no); return }
  Object.assign(u, { song: SONG.t, low: 0, run: 0, path: [], ord: null, act: null });
  fx('song', { x: u.x, y: u.y });
}
export function endSong(u: Unit): void {
  if (!(u.song! > 0)) return; const sung = SONG.t - u.song!; u.song = 0; u.rest = SONG.rest; if (sung >= SONG.warm && !(sim.G.alarm > 0)) u.glow = sim.G.t + SONG.grace;
  for (const f of sim.G.foes) if (f.tune === u.id) { delete f.tune; f.deaf = sim.G.t + SONG.deaf; if (f.st === 'patrol') { f.st = 'back'; f.path = [] } }
}
/** Nobody recognises him while he plays, nor for a moment after a song of some length, unless there is an alarm. */
export const harmless = (f: Foe, u: Unit): boolean => u.k === 'z' && u.blown <= 0 && (u.song! > 0 || u.glow! > sim.G.t && !(sim.G.alarm > 0) && f.st !== 'att');

const free = (f: Foe) => !f.down && !f.named && (f.st === 'patrol' || f.st === 'back') && !f.talk && !f.tune && !f.help && f.hold <= 0 && !(f.flee! > 0) && f.shout <= 0 && f.met < .35 && !(f.deaf! > sim.G.t) && !(f.esc && !foeById(f.esc)?.down);
export function songs(dt: number): void {
  for (const u of sim.G.units) {
    if (u.rest! > 0) u.rest = Math.max(0, u.rest! - dt);
    if (!(u.song! > 0)) continue;
    const left = u.song! - dt;
    if (left <= 0 || u.path.length || u.ord || u.act || u.low || u.gone || u.hp <= 0 || sim.G.alarm > 0) { endSong(u); continue }
    if (Math.floor(left / SONG.beat) !== Math.floor(u.song! / SONG.beat)) fx('song', { x: u.x, y: u.y });
    u.song = left;
    for (const f of sim.G.foes) if (free(f) && hyp(f.x - u.x, f.y - u.y) < SONG.r) {
      const a = Math.atan2(f.y - u.y, f.x - u.x), path = findPath(f.x, f.y, u.x + Math.cos(a) * RING, u.y + Math.sin(a) * RING);
      let l = 0, px = f.x, py = f.y; for (const [i, j] of path) { l += hyp(i - px, j - py); px = i; py = j }
      if (l > SONG.far || hyp(px - u.x, py - u.y) > RING + 1) { f.deaf = sim.G.t + 3; continue } // no way round: he only wonders where it comes from
      f.tune = u.id; f.path = path; f.st = 'patrol'; f.srch = null; f.seen = 0;
    }
  }
}
/** One step of a guard who listens. False when the song is over for him. */
export function listen(f: Foe, dt: number): boolean {
  const u = unit(f.tune); if (!u || !(u.song! > 0)) { delete f.tune; return false }
  if (f.path.length && hyp(f.x - u.x, f.y - u.y) > RING - .2) walk(f, 1.5, dt); else f.path = [];
  if (!f.path.length) f.ang += adiff(Math.atan2(u.y - f.y, u.x - f.x), f.ang) * Math.min(1, dt * 5);
  return true;
}
/** Whether he plays for a place, with every one of these guards who is still on his feet listening. */
export function plays(at: readonly [number, number], r: number, foes: number[]): boolean {
  return sim.G.units.some(u => u.song! > 0 && hyp(u.x - at[0], u.y - at[1]) <= r) && foes.every(n => { const f = foeById('f' + n); return !f || !!f.down || !!f.tune });
}
