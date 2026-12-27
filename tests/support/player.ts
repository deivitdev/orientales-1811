/**
 * Plays missions the way a careful person does: it looks at the vision cones, thinks a few seconds ahead, crawls when
 * somebody is near, waits, hides after an alarm, and only gives orders that the interface can give. Nothing is moved,
 * healed or fulfilled by hand. Thinking ahead happens on a copy of the game, with other random numbers.
 */
import { hyp } from '../../src/core/math';
import { can, los, tileOf } from '../../src/sim/path';
import { newGame, update } from '../../src/sim/game';
import { order } from '../../src/sim/orders';
import { foeById, rule, unit } from '../../src/sim/rules';
import { cannotPlay, harmless } from '../../src/sim/song';
import { sim } from '../../src/sim/state';
import { FOV, rangeOf, sees } from '../../src/sim/vision';
import type { Foe, Order, Unit } from '../../src/sim/types';
import { seeded } from './deterministic-math';

type At = { x: number; y: number };
const DT = 1 / 30;
export const dist = (a: At, b: At) => hyp(a.x - b.x, a.y - b.y);
export const hero = (k: string): Unit => unit(k)!;
export const foe = (n: number): Foe => foeById('f' + n)!;
export const done = (id: string) => !!sim.G.objs[id]!.done;
export class GaveUp extends Error {}

/** Where each hero is heading: only one goal at a time. */
const going = new Map<string, { to: At; near: number; bold: boolean }>();
let next = 0;
/** Stands in for a player who has given up on some technique. */
export const banned = new Set<string>();
export const give = (u: Unit, o: Order) => { if (!banned.has(`${u.k}:${o.k}`)) order(u, o) };

/** Starts a mission with a fixed seed. */
/** Starts a mission. The seed also decides how long the player looks around first, so that patrols are met at other points of their round. */
export function begin(mission: number, difficulty: number, seed: number): void { Math.random = seeded(seed); sim.dif = difficulty; going.clear(); legs.clear(); refuge.clear(); next = 0; planned = false; newGame(mission); wait((seed - 1) * 1.7) }

const hostile = (u: Unit) => sim.G.foes.filter(f => !f.down && !(f.flee! > 0) && !f.tune && !(u.k === 's' && u.blown <= 0 && f.ty === 's') && !(u.k === 'z' && harmless(f, u)));
/** How bad it is to be at each tile now, for one hero. */
function dangers(u: Unit, low: boolean): Float32Array {
  const { M } = sim, d = new Float32Array(M.w * M.h);
  for (const f of hostile(u)) {
    if (f.talk) { for (let j = 0; j < M.h; j++) for (let i = 0; i < M.w; i++) if (sees(f, i + .5, j + .5, low)) d[j * M.w + i]! += 40; continue }
    const R = rangeOf(f) + .8, ahead = f.path[0], turn = ahead ? Math.atan2(ahead[1] - f.y, ahead[0] - f.x) : 0, step = ahead ? Math.min(3, hyp(ahead[0] - f.x, ahead[1] - f.y)) : 0;
    // where he will be in two seconds
    if (ahead) { const px = f.x + Math.cos(turn) * step, py = f.y + Math.sin(turn) * step, S = low ? R * .5 + .5 : R; for (let j = Math.max(0, Math.floor(py - S)); j <= Math.min(M.h - 1, py + S); j++) for (let i = Math.max(0, Math.floor(px - S)); i <= Math.min(M.w - 1, px + S); i++) {
      const x = i + .5, y = j + .5, r = hyp(x - px, y - py), t = M.at(i, j), hid = low && t === 't' || t === '~', off = Math.abs(((Math.atan2(y - py, x - px) - turn + 9 * Math.PI) % (2 * Math.PI)) - Math.PI);
      if (r < 1.2 || !hid && r < S && off < FOV + .2) d[j * M.w + i]! += 21;
    } }
    for (let j = Math.max(0, Math.floor(f.y - R)); j <= Math.min(M.h - 1, f.y + R); j++) for (let i = Math.max(0, Math.floor(f.x - R)); i <= Math.min(M.w - 1, f.x + R); i++) {
      const x = i + .5, y = j + .5, r = hyp(x - f.x, y - f.y), t = M.at(i, j), hid = low && (t === 't') || t === '~'; if (r > R) continue;
      const reach = hid ? 1.7 : low ? R * .5 + .5 : R, off = Math.abs(((Math.atan2(y - f.y, x - f.x) - f.ang + 9 * Math.PI) % (2 * Math.PI)) - Math.PI);
      if (r < 1.5) d[j * M.w + i]! += 30; else if (r < reach && off < FOV + .3 && los(f.x, f.y, x, y)) d[j * M.w + i]! += 40; else if (r < reach && off < FOV + .9) d[j * M.w + i]! += 3;
    }
  }
  if (u.k !== 's') for (const g of sim.G.dogs) if (g.st !== 'eat') for (let j = 0; j < M.h; j++) for (let i = 0; i < M.w; i++) if (hyp(i + .5 - g.x, j + .5 - g.y) < rule().smell + .7) d[j * M.w + i]! += 25;
  return d;
}
/** Whether some guard's round passes close enough to see the ground here. */
const beats = (x: number, y: number) => sim.G.foes.some(f => !f.down && f.path.some(([a, b]) => hyp(a - x, b - y) < 2.4) || !f.down && f.route.length > 1 && f.route.some(([a, b], i) => { const [c, e] = f.route[(i + 1) % f.route.length]!, l = (c - a) ** 2 + (e - b) ** 2, t = l ? Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (e - b)) / l)) : 0; return hyp(a + t * (c - a) - x, b + t * (e - b) - y) < 2.4 }));
/** Cheapest way over the tiles, from the hero to the first one that `end` accepts. */
function way(u: Unit, d: Float32Array, end: (i: number, j: number) => boolean): At[] {
  const { M } = sim, n = M.w * M.h, g = new Float64Array(n).fill(1e9), from = new Int32Array(n).fill(-1), heap: [number, number][] = [], s = Math.floor(u.y) * M.w + Math.floor(u.x);
  const push = (c: number, t: number) => { let k = heap.length; heap.push([c, t]); while (k) { const p = k - 1 >> 1; if (heap[p]![0] <= heap[k]![0]) break; [heap[p], heap[k]] = [heap[k]!, heap[p]!]; k = p } };
  const pop = () => { const r = heap[0]!, e = heap.pop()!; if (heap.length) { heap[0] = e; let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1]![0] < heap[c]![0]) c++; if (heap[k]![0] <= heap[c]![0]) break; [heap[c], heap[k]] = [heap[k]!, heap[c]!]; k = c } } return r };
  // footprints: on dirt, or with wet feet, where a guard walks
  const wet = u.k === 'n' && (u.wet ?? 0) > 0, print = (x: number, y: number) => { const c = M.at(x, y); return u.k === 's' || !(c === ',' || wet && c !== 't' && c !== '~') ? 0 : beats(x + .5, y + .5) ? 14 : 1 };
  g[s] = 0; push(0, s);
  while (heap.length) {
    const [c, t] = pop(); if (c > g[t]!) continue; const i = t % M.w, j = t / M.w | 0;
    if (end(i, j)) { const out: At[] = []; for (let q = t; q !== s && q >= 0; q = from[q]!) out.push({ x: q % M.w + .5, y: (q / M.w | 0) + .5 }); return out.reverse() }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
      const x = i + a, y = j + b; if (!can(x, y, u.k === 'n') || a && b && (!can(i + a, j, u.k === 'n') || !can(i, j + b, u.k === 'n'))) continue;
      const q = y * M.w + x, w = c + (a && b ? 1.41 : 1) * (1 + d[q]! + print(x, y) + (u.k === 'n' && M.at(x, y) !== '~' ? 1 : 0) + (u.k !== 's' && !'t~'.includes(M.at(x, y)) ? .6 : 0)); if (w < g[q]!) { g[q] = w; from[q] = t; push(w, q) }
    }
  }
  return [];
}
export const alerted = () => sim.G.alarm > 0 || sim.G.foes.some(f => !f.down && f.st === 'att');
const calm = (u: Unit) => { for (const k of ['ord'] as const) if (u[k]) return false; return !u.act };

/** Why the last imagined future did not work, for the message when the player gives up. */
export let reason = '';
/** What would happen in the next seconds after some orders: whether somebody would notice, and whatever `look` finds. */
export function foresee(orders: () => void, seconds: number, look?: () => boolean, alarmed = false): { calm: boolean; found: boolean } {
  const { G, M, events } = sim, random = Math.random, before = G.foes.map(f => f.st + f.met), n = G.alarms;
  sim.G = structuredClone(G); sim.M = Object.assign(Object.create(Object.getPrototypeOf(M)), M, { t: M.t.slice(), st: structuredClone(M.st) }); sim.events = []; Math.random = seeded(G.pn + Math.floor(G.t * 10) + 1); quietHost = true;
  let calm = true, found = false; const far = (f: Foe) => sim.G.units.every(u => u.npc || dist(u, f) > 9);
  orders();
  for (let k = 0; k < seconds * 30 && calm; k++) {
    update(DT);
    if (look?.()) { found = true; break }
    calm = sim.G.alarms === n && (!sim.G.over || sim.G.over.win) && sim.G.foes.every((f, i) => f.down || far(f) || alarmed && f.st !== 'att' || f.st === 'patrol' || f.st === 'back' || (before[i] ?? '').startsWith(f.st)) && sim.G.foes.every((f, i) => f.met < .3 || f.down || far(f) || f.met <= +(before[i] ?? '').replace(/^[a-z]+/, ''))
      && sim.G.units.every((u, i) => u.hp >= (G.units[i]?.hp ?? 0));
  }
  if (!found) reason = `${(sim.G.t - G.t).toFixed(1)} s ahead: ` + (calm ? 'nothing happened, ' : 'noticed, ') + sim.G.units.map(u => `${u.id} ${u.x.toFixed(1)},${u.y.toFixed(1)}${u.act ? ' ' + u.act.k : u.ord ? ' (' + u.ord.k + ')' : ''}`).join(' ') + ' / ' + sim.G.foes.filter(f => !f.down && (f.met >= .3 || f.st !== 'patrol' && f.st !== 'back')).map(f => `${f.id} ${f.st} ${f.met.toFixed(1)} ${f.x.toFixed(1)},${f.y.toFixed(1)}`).join(' ');
  sim.G = G; sim.M = M; sim.events = events; Math.random = random; quietHost = false;
  return { calm, found };
}
/** The tests that collect messages can leave out those of an imagined future. */
export let quietHost = false;

const legs = new Set<string>();
function steer(u: Unit): void {
  const goal = going.get(u.id); if (!goal || u.hp <= 0 || u.gone || !calm(u)) return;
  if (dist(u, goal.to) <= goal.near) { if (u.path.length) order(u, { k: 'move', x: u.x, y: u.y }); going.delete(u.id); return }
  // a leg that looked safe is walked to its end, unless something changes
  if (u.path.length && legs.has(u.id) && foresee(() => {}, 3).calm) return; legs.delete(u.id);
  const near = hostile(u).some(f => dist(f, u) < 13), low = near && u.k !== 's' && !u.carry, W = sim.M.w;
  const d = dangers(u, low); let p = way(u, d, (i, j) => hyp(i + .5 - goal.to.x, j + .5 - goal.to.y) <= Math.max(.8, goal.near - .75)); if (!p.length && dist(u, goal.to) < 1.6) p = [goal.to];
  if (!p.length) return;
  // from one hiding place to the next, thinking as far ahead as that takes
  const shelter = (q: At) => { const t = tileOf(q); return t === 't' || u.k === 'n' && t === '~' };
  let leg = p.findIndex((q, i) => i > 1 && shelter(q)); if (leg < 0) leg = p.length - 1; leg = Math.min(leg, 22);
  const along = (crawl: boolean, run = false) => () => { const v = unit(u.id)!; v.low = crawl ? 1 : 0; const k = leg, q = k === p.length - 1 && dist(p[k]!, goal.to) < 1 ? goal.to : p[k]!; order(v, { k: 'move', ...q, run }) };
  const stay = () => { const v = unit(u.id)!; v.low = low ? 1 : 0; order(v, { k: 'move', x: v.x, y: v.y }) };
  if (!near || goal.bold) return along(low)();
  const close = hostile(u).some(f => dist(f, u) < rangeOf(f) + 1.5);
  const crawling = along(true), walking = along(false);
  for (const o of !low ? [walking] : close ? [crawling, walking] : [walking, crawling]) if (foresee(o, Math.min(20, 6 + leg / (o === crawling ? 1.1 : 2))).calm) { legs.add(u.id); return o() }
  if (foresee(stay, 4).calm) return stay();
  leg = 0; p = way(u, d, (i, j) => d[j * W + i]! < 3 && hyp(i + .5 - u.x, j + .5 - u.y) > 1.5 && (sim.M.at(i, j) === 't' || hostile(u).every(f => hyp(f.x - i, f.y - j) > 6)));
  leg = Math.min(p.length - 1, 8); if (p.length) for (const o of [along(true), along(false), along(false, true)]) if (foresee(o, 3).calm) return o();
  if (p.length) along(false, true)();
}
/** After an alarm everybody runs for tall grass far from the guards, and moves on if somebody comes to search it. */
const refuge = new Map<string, At>();
function hide(u: Unit): void {
  if (u.k === 's' && u.blown <= 0 || u.act || u.hp <= 0 || u.gone) return;
  const { M } = sim, sheltered = tileOf(u) === 't' || u.k === 'n' && tileOf(u) === '~', stay = () => { const v = unit(u.id)!; v.low = 1; if (v.path.length || v.ord) order(v, { k: 'move', x: v.x, y: v.y }) };
  if (sheltered && foresee(stay, 3, undefined, true).calm) { refuge.delete(u.id); return stay() }
  const at = refuge.get(u.id); if (at && dist(at, u) < .8) refuge.delete(u.id); else if (at && u.path.length && foresee(() => {}, 1.5, undefined, true).calm) return;
  const d = dangers(u, false); let best: (() => void) | null = null;
  for (const [far, apart] of [[7, 2], [3, 1.5], [3, 6], [5, 10]] as const) {
    const p = way(u, d, (i, j) => (M.at(i, j) === 't' || u.k === 'n' && M.at(i, j) === '~') && hyp(i + .5 - u.x, j + .5 - u.y) > apart && d[j * M.w + i]! < 3 && hostile(u).every(f => hyp(f.x - i - .5, f.y - j - .5) > far)); if (!p.length) continue;
    for (const [low, run] of [[0, !u.carry], [1, false]] as const) { const o = () => { const v = unit(u.id)!; v.low = low; order(v, { k: 'move', ...p.at(-1)!, run }) }, go = () => { refuge.set(u.id, p.at(-1)!); o() }; best ??= go; if (foresee(o, 4, undefined, true).calm) return go() }
  }
  best?.();
}
/** Whether Zorzal had better play now: somebody is on his way to look, and nobody minds a singer, but only one who plays before he is noticed. */
const singsFirst = (u: Unit) => u.k === 'z' && !u.gone && !alerted() && !cannotPlay(u) && sim.G.foes.some(f => !f.down && !f.role && (f.st === 'sus' || f.st === 'srch' || f.st === 'trk') && dist(f, u) < 5 && los(f.x, f.y, u.x, u.y));
export function tick(): void {
  if (sim.G.over) return;
  if (next-- <= 0 && !(planned && !alerted())) { next = 9; for (const u of sim.G.units) if (!u.npc && !(u.song! > 0 && !alerted())) { if (singsFirst(u)) { going.delete(u.id); give(u, { k: 'song' }) } else if (alerted() || !u.act && u.k !== 's' && sim.G.foes.some(f => !f.down && !f.role && (f.st === 'sus' || f.st === 'srch' || f.st === 'trk') && dist(f, u) < 6 && los(f.x, f.y, u.x, u.y))) hide(u); else { steer(u); if (!going.has(u.id) && !u.ord && !u.act && !u.path.length && !u.carry && !u.gone && u.k !== 's') u.low = 1 } } }
  if (watch) watch();
  update(DT);
}
/** A plan of several steps is under way: nobody improvises. */
let planned = false;
let watch: (() => void) | null = null;
export const watching = (f: (() => void) | null) => { watch = f };
/** Lets time pass until something is true. Gives up after so many seconds, or when the mission ends. */
export function until(what: string, test: () => boolean, seconds = 240): void {
  for (let k = 0; k < seconds * 30; k++) { if (test()) return; if (sim.G.over) break; tick() }
  if (!test()) throw new GaveUp(`${what} at ${sim.G.t.toFixed(0)} s: ${sim.G.over ? JSON.stringify(sim.G.over.why ?? 'won') : 'too long; last idea: ' + reason}`);
}
export const wait = (seconds: number) => { const t = sim.G.t + seconds; until('waiting', () => sim.G.t >= t || !!sim.G.over, seconds + 5) };
export const send = (k: string, x: number, y: number, near = .6, bold = false) => { going.set(k, { to: { x, y }, near, bold }) };
export const stop = (k: string) => { going.delete(k); const u = hero(k); order(u, { k: 'move', x: u.x, y: u.y }) };
export const arrived = (...ks: string[]) => ks.every(k => !going.has(k));
export function go(k: string, x: number, y: number, near = .6, seconds = 240): void { send(k, x, y, near); until(`${k} going to ${x}, ${y}`, () => arrived(k), seconds) }
/** Nobody who matters can see this place, or will reach it soon. */
export const quiet = (u: Unit, at: At, r = 5, but: Foe[] = []) => !alerted() && hostile(u).every(f => but.includes(f) || f.talk || dist(f, at) > 1.5 && !(sees(f, at.x, at.y)) && (dist(f, at) > r || !los(f.x, f.y, at.x, at.y)));
/** Repeats an order until its effect is there. */
export function insist(what: string, k: string, o: () => Order | null, effect: () => boolean, seconds = 200, ahead = 7, need = false, after = 0): void {
  let t = 0;
  until(what, () => { if (effect()) return true; const u = hero(k); if (sim.G.t >= t && !alerted() && calm(u)) { const q = o(); if (q) { let since = 0; const seen = foresee(() => give(unit(u.id)!, { ...q }), ahead + after, () => { if (!effect()) { since = 0; return false } since ||= sim.G.t; return sim.G.t >= since + after }); t = sim.G.t + .4; if (seen.found || seen.calm && !need) { going.delete(k); give(u, q); t = sim.G.t + 1 } } } return false }, seconds);
}
/** From behind, or out of his sight, and with no one else looking. */
export const blind = (u: Unit, f: Foe) => { const a = Math.abs(((Math.atan2(u.y - f.y, u.x - f.x) - f.ang + 9 * Math.PI) % (2 * Math.PI)) - Math.PI); return a > 1.1 };
/** Goes to fulfil an objective and away again at once, when both can be done unseen. */
export function dash(what: string, k: string, o: Order, id: string | (() => boolean), to: At, seconds = 240, after = 4, run = false): void {
  let next = 0, leaving = false; const away = () => { hero(k).low = 0; order(hero(k), { k: 'move', ...to, run }) }, over = () => typeof id === 'string' ? done(id) : id();
  until(what, () => {
    if (leaving || over()) { if (!leaving) { leaving = true; hero(k).low = 0; away() } return !hero(k).path.length || alerted() }
    if (sim.G.t < next || alerted() || !calm(hero(k))) return false; next = sim.G.t + .4;
    for (const low of [0, 1]) { let t = 0; const go = () => { going.delete(k); hero(k).low = low as 0 | 1; give(hero(k), { ...o }) };
    if (foresee(go, 20 + after, () => { if (!t && !over()) return false; if (!t) { t = sim.G.t; away() } return !sim.G.foes.some(f => f.found && f.down) && sim.G.t > t + after && (run || !hero(k).path.length) }).found) { go(); break } }
    return false;
  }, seconds);
}
/** Carries out a plan of several steps, for one hero or more, as soon as thinking it through shows that it works. Of several plans, the first that does. `stirred`: guards may come to look, as they do when smoke clears, but must not see anybody. */
export function together(what: string, plans: (() => () => boolean) | (() => () => boolean)[], horizon: number, seconds = 300, stirred = false): boolean {
  let next = 0, step: (() => boolean) | null = null;
  try { until(what, () => {
    if (step) return step() || alerted();
    if (alerted() || sim.G.t < next) return false; next = sim.G.t + .5;
    const plan = [plans].flat().find(p => foresee(() => {}, horizon, p(), stirred).found); if (plan) { step = plan(); planned = true }
    return false;
  }, seconds) } finally { planned = false }
  return !alerted();
}
/** The same, but when no chance comes in that time it only says so. */
export function attempt(...args: Parameters<typeof together>): boolean { try { return together(args[0], args[1], args[2], args[3] ?? 60, args[4]) } catch (e) { if (!(e instanceof GaveUp) || sim.G.over) throw e; return false } }
/** The steps of a plan: each gives its orders once and then waits for its condition. */
export const steps = (...list: [orders: () => void, reached: () => boolean][]) => () => { let k = -1; const on = () => { k++; list[k]?.[0]() }; return () => { if (k < 0) on(); while (k < list.length && list[k]![1]()) on(); return k >= list.length } };
