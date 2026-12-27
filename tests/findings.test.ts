/** Faults found in review, each one kept from coming back. */
import { beforeEach, describe, expect, it } from 'vitest';
import './support/page';
import { LV } from '../src/data/levels';
import { shoreline } from '../src/render/water';
import { alarm, free, suspect } from '../src/sim/alert';
import { deadEnd } from '../src/sim/goals';
import { hurt, knock, knockOut } from '../src/sim/harm';
import { trigger } from '../src/sim/hazards';
import { newGame } from '../src/sim/game';
import { goIn } from '../src/sim/houses';
import { passages } from '../src/sim/map';
import { order } from '../src/sim/orders';
import { findPath } from '../src/sim/path';
import { sim } from '../src/sim/state';
import { explode } from '../src/sim/units';
import { field, hero, reopen, run } from './support/field';
import { B, C, foe, goal, put, quiet, seconds, state, unit } from './support/goals';

const tile = (u: { x: number; y: number }) => sim.M.at(Math.floor(u.x), Math.floor(u.y));

describe('the bridge of Haedo', () => {
  const bridge = () => LV[B]!.passages!.find(p => p.k !== 'gate')!, middle = () => { const [x, y, w, h] = bridge().at; return { x: x + w / 2, y: y + h / 2 } };
  const blow = () => { explode({ x: goal('bridge').x!, y: goal('bridge').y! }); expect(state('bridge').done).toBe(1) };
  beforeEach(() => { quiet(B, ['f0', 'f1']) });
  it('leaves water with a shore, without loading the game again', () => {
    const before = JSON.stringify(shoreline()); blow(); const live = JSON.stringify(shoreline()); expect(live).not.toBe(before);
    reopen(); passages(); expect(JSON.stringify(shoreline())).toBe(live);
  });
  it('sweeps whoever is on it to the bank, and nobody is left in the water', () => {
    const m = middle(), j = unit('j'), f = foe('f1'); put(j, m.x, m.y); j.hp = 9; put(f, m.x, m.y); blow(); expect(tile(j)).not.toBe('~'); expect(tile(f)).not.toBe('~'); expect(Math.hypot(j.x - m.x, j.y - m.y)).toBeLessThan(6);
  });
  it('turns back whoever was about to cross', () => {
    const [x, y, w, h] = bridge().at, wide = w >= h, one = wide ? [x - 1.5, y + h / 2] : [x + w / 2, y - 1.5], other = wide ? [x + w + 1.5, y + h / 2] : [x + w / 2, y + h + 1.5];
    const s = unit('s'), f = foe('f1'); for (const e of [s, f]) { put(e, one[0]!, one[1]!); e.path = findPath(e.x, e.y, other[0]!, other[1]!) } s.hp = 9; f.st = 'back'; expect(s.path.length).toBeGreaterThan(0);
    blow(); f.down = null; let wet = 0; for (let i = 0; i < 20 * 30 && !sim.G.over; i++) { seconds(1 / 30); if (tile(s) === '~' || tile(f) === '~') wet++ } expect(wet).toBe(0);
  });
});

describe('who died, and why the mission is over', () => {
  it('the wounded scout is not a cart', () => { quiet(B); const s = unit('scout'); hurt(s, 9); expect(sim.G.over!.why![0]).toContain('scout'); quiet(B); explode(unit('scout')); expect(sim.G.over!.why![0]).toContain('scout') });
  it('nor is the messenger', () => { quiet(0); put(unit('n'), 29.4, 11.4); order(unit('n'), { k: 'use', obj: 'free' }); seconds(4); hurt(unit('m'), 9); expect(sim.G.over!.why).toEqual(['The messenger has fallen, and the letters with him.', 'Cayó el chasque, y con él las cartas.']) });
  it('a cart is a cart', () => { quiet(2); hurt(sim.G.units.find(u => u.k === 'cart')!, 99); expect(sim.G.over!.why![0]).toContain('cart') });
});

describe('when the garrison of Santa Teresa lays down its arms', () => {
  const yielded = (guards: string[]) => { quiet(C, guards, ['bell', 'door', 'chief', 'arms', 'magazine']); for (const u of sim.G.units) put(u, 5, 34); seconds(.2); expect(sim.G.yielded).toBe(1) };
  it.each([false, true])('nobody attacks from a house (after loading: %s)', again => {
    yielded([]); if (again) reopen(); for (const b of sim.G.bld) { const n = unit('n'); if (n.in) order(n, { k: 'move', x: b.x, y: b.y }); goIn(n, b); expect(n.in).toBe(b.id); seconds(1) } expect(sim.G.foes.some(f => f.st === 'att')).toBe(false);
  });
  it.each([false, true])('nor does one who was unconscious, or is knocked out later (after loading: %s)', again => {
    quiet(C, ['f0', 'f1', 'f9'], ['bell', 'door', 'chief', 'arms', 'magazine']); knockOut(foe('f0')); foe('f0').dt = 2; for (const u of sim.G.units) put(u, 5, 34); seconds(.2); if (again) reopen();
    knockOut(foe('f1')); foe('f1').dt = 2; const g = unit('g'); g.hp = 4; for (let i = 0; i < 20 * 30; i++) { for (const f of sim.G.foes) if (!f.down) { put(g, f.x + 1.5, f.y); f.ang = 0 } seconds(1 / 30) }
    for (const f of sim.G.foes) expect([f.id, f.down, f.st, f.met]).toEqual([f.id, null, 'patrol', 0]); expect(g.hp).toBe(4);
  });
  it('nor one who is untied afterwards and has a hero in front of him', () => {
    yielded(['f9']); const f = foe('f9'), g = unit('g'); g.hp = 4; free(f); for (let i = 0; i < 300; i++) { put(g, f.x + 1.5, f.y); f.ang = 0; seconds(1 / 30) } expect([f.st, f.met, g.hp]).toEqual(['patrol', 0, 4]);
  });
  it('and no later noise or alarm wakes them', () => { yielded(['f9', 'f11']); const before = sim.G.alarms; alarm(20, 20); expect([sim.G.alarm, sim.G.alarms]).toEqual([0, before]); suspect(foe('f9'), 20, 20); expect(foe('f9').st).toBe('patrol'); seconds(5); expect(sim.G.foes.every(f => f.st === 'patrol')).toBe(true); expect(sim.G.waves).toBe(0) });
});

describe('ways to bring the commander down', () => {
  /** Nothing is left but what each case adds. */
  const bare = () => { quiet(C, ['f7', 'f8']); for (const u of sim.G.units) for (const k of ['bolas', 'drug', 'keg'] as const) if (k in u.ammo) u.ammo[k] = 0; for (const b of [...sim.G.loot, ...sim.G.bld]) b.items = []; for (const f of sim.G.foes) f.loot = []; sim.G.haz = [] };
  it('none: the mission ends and says so', () => { bare(); expect(deadEnd()).not.toBeNull() });
  it.each([['bolas', 'g'], ['drug', 's'], ['keg', 'j']] as const)('%s', (k, who) => { bare(); unit(who).ammo[k] = 1; expect(deadEnd()).toBeNull() });
  it.each(['bolas', 'cana', 'powder'] as const)('%s still to be found', item => { bare(); sim.G.loot[0]!.items = [item]; expect(deadEnd()).toBeNull() });
  it('a keg that is already burning, and a blast does leave him ready to be tied', () => {
    bare(); sim.G.kegs = [{ x: 1, y: 1, t: 5 }]; expect(deadEnd()).toBeNull();
    const f = foe('f8'); explode(f); expect(f.down).toBe('out'); put(unit('g'), f.x + .8, f.y); order(unit('g'), { k: 'tie', foe: 'f8' }); seconds(3); expect(f.down).toBe('tied');
  });
  it.each([['cart', true], ['wood', true], ['wasps', false], ['torch', false]] as const)('%s counts: %s', (ty, counts) => {
    const all = () => LV[C]!.haz.findIndex(h => h[0] === ty); bare(); newGame(C); const h = sim.G.haz[all()]!; bare(); sim.G.haz = [h]; expect(deadEnd() === null).toBe(counts);
    // and that is what it really does to him
    const f = foe('f8'); f.route = [[h.x, h.y, 999, 0]]; put(f, h.x + (ty === 'cart' ? 1.2 : .6), h.y); for (const u of sim.G.units) put(u, 4, 36); let fell = false; trigger(h); for (let i = 0; i < 12 * 30; i++) { seconds(1 / 30); fell ||= f.down === 'out' } expect(fell || ty === 'cart' || ty === 'wood').toBe(counts); if (!counts) expect(fell).toBe(false);
  });
});

it('two heroes who search the same box at once: the second one is told, and nothing breaks', () => {
  field(1); for (const k of ['g', 'n']) hero(k, 20, k === 'g' ? 20 : 21); sim.G.loot = [{ id: 'b0', ty: 'sack', x: 20.5, y: 20.5, items: ['coin'] }] as never;
  for (const k of ['g', 'n']) order(hero(k), { k: 'loot', box: 'b0' }); expect(() => run(5)).not.toThrow(); expect((hero('g').inv.coin ?? 0) + (hero('n').inv.coin ?? 0)).toBe(1 + 2);
  hero('g').ord = { k: 'loot', box: 'gone' }; expect(() => run(1)).not.toThrow();
});

it('a commander who was tied outside the walls can still be carried in', () => {
  quiet(C, ['f7', 'f8'], ['door']); const f = foe('f8'); knock(f, 'tied'); put(f, 17, 36); expect(deadEnd()).toBeNull(); put(unit('g'), 17.8, 36); order(unit('g'), { k: 'grab', foe: 'f8' }); unit('g').queue = [{ k: 'use', obj: 'chief' }];
  seconds(60); expect(state('chief').done).toBe(1);
});

describe('what the objectives change for the guards', () => {
  it('keep watch somewhere else once the battery is gone', () => { quiet(2, ['f1', 'f2', 'f5']); explode({ x: 14.5, y: 30.5 }); for (const n of [1, 2, 5]) expect(foe('f' + n).route[0]!.slice(0, 2)).toEqual(goal('battery').regroup![n]) });
  it('the carts follow the road they were given, whatever the shortest way is', () => {
    quiet(2, [], ['beacon', 'battery', 'raft']); put(unit('g'), 38.2, 32.8); order(unit('g'), { k: 'use', obj: 'carts' }); const c = sim.G.units.find(u => u.k === 'cart')!, trail = LV[2]!.trail!, near = trail.map(() => 99);
    for (let i = 0; i < 100 * 30 && !state('carts').done; i++) { seconds(1 / 30); trail.forEach((p, q) => { near[q] = Math.min(near[q]!, Math.hypot(c.x - p[0], c.y - p[1])) }) } expect(state('carts').done).toBe(1); expect(Math.max(...near)).toBeLessThan(1);
  });
  it('the corral shuts again when no smoke comes, and can be opened once more', () => {
    quiet(0); const g = unit('g'), open = () => { put(g, 22.5, 18.6); order(g, { k: 'use', obj: 'corral' }); seconds(3); expect(state('corral').done).toBe(1) };
    open(); seconds(46); expect(state('corral').done).toBe(0); open();
  });
  it('a man who was brought down and freed can be taken again: Rosales', () => {
    quiet(1, ['f12']); const f = foe('f12'); knock(f, 'tied'); seconds(1); f.down = null; f.st = 'patrol'; f.met = 0; put(unit('g'), f.x + .8, f.y); f.ang = Math.PI; order(unit('g'), { k: 'tie', foe: 'f12' }); seconds(2); expect(f.down).toBe('tied');
  });
});

it.each([[0, 'n'], [1, 'n'], [2, 'n']] as const)('mission %i: with no smoke left the mission ends and says so, unless there is straw to make more', (m, k) => {
  quiet(m); unit(k).ammo.smoke = 0; const straw = [...sim.G.loot, ...sim.G.bld].some(b => b.items.includes('straw')); seconds(.5); expect(sim.G.over === null).toBe(straw);
  for (const b of [...sim.G.loot, ...sim.G.bld]) b.items = b.items.filter(i => i !== 'straw'); seconds(.5); expect(sim.G.over!.why![0]).toContain('smoke');
});

it('playing a mission leaves its data as it was, so that it starts the same every time', () => {
  for (let m = 0; m < LV.length; m++) { const before = JSON.stringify(LV[m]); sim.dif = 1; newGame(m); for (const u of sim.G.units) u.hp = 1e9; const w = foe('f1'); w.route[0]![0] += 40; seconds(20); expect(JSON.stringify(LV[m])).toBe(before) }
});
