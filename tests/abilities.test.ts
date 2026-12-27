/** Smoke, song, fuses and sabotage: what each one does, when it ends, and what it does together with the others. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { alarm } from '../src/sim/alert';
import { CLOUD, FUSE, SONG } from '../src/data/tuning';
import { hurt } from '../src/sim/harm';
import { order } from '../src/sim/orders';
import { blocked } from '../src/sim/rules';
import { ruined } from '../src/sim/sabotage';
import { release, smoky } from '../src/sim/smoke';
import { sim } from '../src/sim/state';
import { sees } from '../src/sim/vision';
import type { Foe, Unit } from '../src/sim/types';
import { field, guard, hero, reopen, run, seeded, until, wall } from './support/field';

const PI = Math.PI, { random } = Math;
beforeEach(() => { Math.random = seeded(7) });
afterEach(() => { Math.random = random });
const smoke = (u: Unit, x: number, y: number) => order(u, { k: 'smoke', x, y }), sing = (u: Unit) => order(u, { k: 'song' });
const events = (k: string) => sim.events.filter(e => e.k === k).length;

describe('the smoke arrow', () => {
  beforeEach(() => field(1));
  it('hides what is behind it and inside it, except at arm\'s length, for as long as it lasts', () => {
    const ahead = (f: Foe) => { f.ang = 0; return f }; // on guard duty they look from side to side
    const f = guard('a', 20, 20); expect(sees(ahead(f), 24, 20)).toBeGreaterThan(0);
    smoke(hero('n', 23, 25), 23, 20); expect(until(() => smoky(23, 20), 3)).toBeLessThan(1.5);
    expect(sees(ahead(f), 25, 20)).toBe(0); expect(sees(ahead(f), 23, 20)).toBe(0); expect(sees(ahead(f), 20.6, 20)).toBe(2); f.ang = PI / 2; expect(sees(f, 20, 23)).toBeGreaterThan(0);
    run(CLOUD.t - 1); expect(sees(ahead(f), 24, 20)).toBe(0); run(1.5); expect(sees(ahead(f), 24, 20)).toBeGreaterThan(0);
  });
  it('is laid from where he can see the place, and costs one arrow', () => {
    const n = hero('n', 20, 20), had = n.ammo.smoke!; for (let y = 14; y < 27; y++) wall(24, y);
    smoke(n, 26, 20); run(2); expect(sim.G.smoke ?? []).toEqual([]); until(() => sim.G.smoke?.length); expect(n.ammo.smoke).toBe(had - 1);
    expect(Math.hypot(n.x - 26, n.y - 20)).toBeLessThanOrEqual(7.01);
  });
  it('hurts nobody, raises no alarm, and costs no honour', () => {
    const f = guard('a', 23, 20, PI); hero('g', 22.4, 20.8).hp = 3; release(23, 20); run(CLOUD.t + 3);
    expect(f.down).toBeNull(); expect(hero('g').hp).toBeLessThanOrEqual(3); expect([sim.G.kills, sim.G.tied]).toEqual([0, 0]);
    field(1); guard('a', 23, 20, PI); release(23, 20); run(CLOUD.t + 20); expect([sim.G.kills, sim.G.alarms]).toEqual([0, 0]);
  });
  it('brings the guards nearby when it clears, not before, and not those far away', () => {
    const near = guard('a', 20, 20, PI), far = guard('b', 40, 20); release(25, 20); run(CLOUD.t - .5); expect(near.st).toBe('patrol');
    run(1); expect(near.st).toBe('sus'); expect(Math.hypot(near.tx - 25, near.ty2 - 20)).toBeLessThan(1); expect(far.st).toBe('patrol'); expect(sim.G.alarm).toBeLessThanOrEqual(0);
    run(6); expect(near.x).toBeGreaterThan(22);
  });
  it('does not deafen anybody', () => {
    const f = guard('a', 20, 20, PI); release(23, 20); const u = hero('g', 21.8, 20); order(u, { k: 'move', x: 24, y: 20, run: true }); run(1); expect(f.st).not.toBe('patrol');
  });
  it('lets Soledad work beside an officer, who knows her at once without it', () => {
    const meet = (veil: boolean) => { field(1); const f = guard('a', 20, 20, 0, 'o'); hero('s', 23, 20); if (veil) release(23, 20); let worst = 0; run(CLOUD.t - 1, () => { worst = Math.max(worst, f.met) }); return worst };
    expect(meet(false)).toBeGreaterThanOrEqual(1); expect(meet(true)).toBe(0);
  });
  it('lets Cimarrón reach and tie a guard who looks straight at him', () => {
    const rush = (veil: boolean) => { field(1); const f = guard('a', 20, 20, 0), g = hero('g', 25, 20); if (veil) release(21.5, 20); order(g, { k: 'tie', foe: 'a' }); run(6); return [f.down, sim.G.alarms] };
    expect(rush(true)).toEqual(['tied', 0]); expect(rush(false)[0]).not.toBe('tied');
  });
});

describe('the song', () => {
  let z: Unit; beforeEach(() => { field(2); z = hero('z', 24, 24) });
  const deafen = () => run(1);
  it('gathers soldiers and officers around him, but no named commander and nobody from afar', () => {
    const s = guard('a', 27, 24, 0), o = guard('b', 24, 20.5, 0, 'o'), boss = guard('c', 21, 24, 0, 'o'), far = guard('d', 31, 24); boss.named = 'man';
    sing(z); run(5); expect([s.tune, o.tune, boss.tune, far.tune]).toEqual(['z', 'z', undefined, undefined]);
    for (const f of [s, o]) { expect(Math.hypot(f.x - z.x, f.y - z.y)).toBeLessThan(2.2); expect(Math.cos(Math.atan2(z.y - f.y, z.x - f.x) - f.ang)).toBeGreaterThan(.98) }
    expect(sim.G.alarms).toBe(0);
  });
  it('makes nobody suspicious of him while it lasts, unlike when he only stands there', () => {
    const watch = (song: boolean) => { field(2); z = hero('z', 24, 24); const f = guard('a', 27, 24, PI); if (song) sing(z); let worst = 0; run(6, () => { worst = Math.max(worst, f.met) }); return worst };
    expect(watch(true)).toBe(0); expect(watch(false)).toBeGreaterThanOrEqual(1);
  });
  it('keeps the listeners\' eyes on him, but they notice who comes too close', () => {
    const cross = (y: number) => { field(2); z = hero('z', 24, 24); const f = guard('a', 26, 24, PI); sing(z); run(3); let worst = 0; hero('g', z.x - 2.5, y); run(3, () => { worst = Math.max(worst, f.met) }); return worst };
    expect(cross(28.2)).toBe(0); z = hero('z');
    field(2); z = hero('z', 24, 24); const f = guard('a', 26, 24, PI); sing(z); run(3); hero('g', f.x - .9, f.y + .3); run(3); expect(f.met).toBeGreaterThan(0);
  });
  const ends: [string, () => void][] = [['he moves', () => order(z, { k: 'move', x: 20, y: 24 })], ['he does something else', () => order(z, { k: 'coin', x: 25, y: 25 })], ['he is hurt', () => hurt(z, 1)], ['an alarm starts', () => alarm(40, 40)], ['he is told to stop', () => sing(z)], ['it is over', () => run(SONG.t)]];
  it.each(ends)('ends when %s, and then he rests', (_why, act) => {
    const f = guard('a', 27, 24); sing(z); run(3); expect(f.tune).toBe('z'); act(); deafen();
    expect(z.song).toBe(0); expect(f.tune).toBeUndefined(); expect(blocked(z, 'song')).not.toBeNull(); expect(z.rest).toBeGreaterThan(SONG.rest - 6);
  });
  it('shields him for a moment after a song of some length, but not after a few notes', () => {
    const walkOff = (sung: number) => { field(2); z = hero('z', 24, 24); sing(z); run(sung); const f = guard('a', 28, 24, PI); order(z, { k: 'move', x: 24, y: 30 }); let worst = 0; run(3, () => { f.ang = PI; worst = Math.max(worst, f.met) }); return worst };
    expect(walkOff(SONG.warm + 1)).toBe(0); expect(walkOff(.2)).toBeGreaterThan(.3); expect(walkOff(SONG.warm - 1)).toBeGreaterThan(.3);
  });
  it('cannot start during an alarm, or when they have already noticed him', () => {
    alarm(40, 40); sing(z); run(.2); expect(z.song ?? 0).toBe(0);
    field(2); z = hero('z', 24, 24); guard('a', 26, 24, PI); run(1.2); sing(z); run(.2); expect(z.song ?? 0).toBe(0);
  });
  it('does not catch the same guard again for a while, so nobody can be kept for ever', () => {
    const f = guard('a', 27, 24); let caught = 0; const T = 240;
    run(T, () => { if (f.tune) caught += 1 / 30; if (f.st === 'patrol' && !(z.song! > 0) && !blocked(z, 'song')) sing(z) });
    expect(caught).toBeGreaterThan(15); expect(caught / T).toBeLessThan(.45);
  });
  it('lets Cimarrón tie a listener from behind', () => {
    const f = guard('a', 28, 24); sing(z); run(4); hero('g', f.x + 3.5, f.y).low = 1; order(hero('g'), { k: 'tie', foe: 'a' }); run(5);
    expect(f.down).toBe('tied'); expect(sim.G.alarms).toBe(0);
  });
});

describe('the fuse of a keg', () => {
  beforeEach(() => field(1));
  const lay = (long: boolean) => { const j = hero('j', 24, 24); order(j, { k: 'keg', x: 24, y: 24, ...long ? { long: 1 } : {} }); until(() => sim.G.kegs.length); hero('j', 2, 2); return j };
  it.each([[false, FUSE.short], [true, FUSE.long]])('long %s: it burns for %i seconds', (long, t) => { lay(long); expect(until(() => !sim.G.kegs.length)).toBeCloseTo(t, 0); expect(events('boom')).toBe(1) });
  it('the blast draws the guards to it, away from where they were', () => {
    const f = guard('a', 30, 24, 0); lay(false); until(() => events('boom')); expect(f.st).toBe('sus'); run(3); expect(f.x).toBeLessThan(28); expect(sim.G.alarms).toBe(1);
  });
  it('a guard who sees a long fuse goes and puts it out, and the powder can be picked up again', () => {
    lay(true); const f = guard('a', 29, 24, PI); expect(until(() => !sim.G.kegs.length, 20)).toBeLessThan(15); expect(events('boom')).toBe(0); expect(f.down).toBeNull(); expect(sim.G.alarms).toBe(0);
    const crate = sim.G.loot.at(-1)!; expect(crate.items).toEqual(['powder']); sim.G.foes = []; const j = hero('j', 24, 25), had = j.ammo.keg!; order(j, { k: 'loot', box: crate.id }); run(2); expect(j.ammo.keg).toBe(had + 1);
  });
  it('but not a short one, and not one that he has not seen', () => {
    lay(false); guard('a', 29, 24, PI); run(5); expect(sim.G.kegs).toHaveLength(1);
    field(1); guard('a', 29, 24, 0); lay(true); run(20); expect(sim.G.kegs).toHaveLength(1);
  });
  it('nobody reaches a fuse through a wall', () => {
    const beside = (walled: boolean) => { field(1); if (walled) for (let y = 0; y < 48; y++) wall(25, y); const j = hero('j', 24.8, 24.5); order(j, { k: 'keg', x: 24.8, y: 24.5, long: 1 }); until(() => sim.G.kegs.length); hero('j', 2, 2); const f = guard('a', 26.1, 24.5, PI); run(5, () => { Object.assign(f, { x: 26.1, y: 24.5, st: 'sus', tm: 9, path: [] }) }); return sim.G.kegs.length };
    expect(beside(false)).toBe(0); expect(beside(true)).toBe(1);
  });
  it('one far away opens the road for the others', () => {
    const f = guard('a', 34, 24, PI / 2); lay(true); until(() => events('boom'), 40); run(5);
    expect(Math.hypot(f.x - 34, f.y - 24)).toBeGreaterThan(5);
  });
});

describe('sabotage', () => {
  beforeEach(() => field(1));
  const spoil = (kind: 'alarm' | 'arms') => { const n = sim.L.works!.findIndex(w => w.k === kind), w = sim.L.works![n]!; hero('j', w.x, w.y + 1); order(hero('j'), { k: 'sabotage', work: n }); run(4); expect(sim.G.ruined).toEqual([n]); return w };
  it('makes no noise at all, even beside a guard who looks the other way', () => {
    const w = sim.L.works![0]!, f = guard('a', w.x + 2.6, w.y + 1, 0); spoil('alarm'); expect(f.st).toBe('patrol'); expect(sim.G.alarms).toBe(0);
  });
  it('of the alarm barrel: an alarm brings no reinforcements, though the guards still come', () => {
    const waves = (soak: boolean) => { field(1); const boss = guard('b', 40, 40, 0, 'o'); boss.named = 'pos'; const f = guard('a', 30, 30); if (soak) spoil('alarm'); alarm(25, 30); return [sim.G.waves, f.st] };
    expect(waves(false)).toEqual([1, 'sus']); expect(waves(true)).toEqual([0, 'sus']); expect(ruined('alarm')).toBe(true);
  });
  it('of the muskets: about half of the shots fail', () => {
    const shots = (soak: boolean) => { field(1); if (soak) spoil('arms'); let fired = 0, failed = 0;
      for (let q = 0; q < 60; q++) { sim.G.foes = []; const f = guard('a' + q, 20, 20), t = hero('g', 24, 20); t.hp = 4; Object.assign(f, { st: 'att', met: 1, cd: 0, aim: .01, tx: 24, ty2: 20 }); sim.events = []; until(() => { t.hp = 4; return f.cd > 0 }, 3); if (events('click')) failed++; else fired++ }
      return failed / (fired + failed) };
    expect(shots(false)).toBe(0); const f = shots(true); expect(f).toBeGreaterThan(.3); expect(f).toBeLessThan(.7);
  });
  it('is done once, and only by Joaquín at its side', () => {
    spoil('arms'); const n = sim.G.ruined![0]!; order(hero('j'), { k: 'sabotage', work: n }); run(4); expect(sim.G.ruined).toEqual([n]);
  });
});

describe('a game kept in the browser in the middle of it goes on exactly the same', () => {
  const cases: [string, number, () => void][] = [
    ['a cloud', 1, () => { guard('a', 20, 20); smoke(hero('n', 23, 25), 23, 20) }],
    ['a song', 2, () => { guard('a', 27, 24); sing(hero('z', 24, 24)) }],
    ['a rest after a song', 2, () => { guard('a', 27, 24); const z = hero('z', 24, 24); sing(z); run(2); sing(z) }],
    ['a long fuse that a guard is about to put out', 1, () => { guard('a', 29, 24, PI); order(hero('j', 24, 24), { k: 'keg', x: 24, y: 24, long: 1 }) }],
    ['a sabotage', 1, () => { const w = sim.L.works![0]!; order(hero('j', w.x, w.y + 1), { k: 'sabotage', work: 0 }) }],
  ];
  it.each(cases)('%s', (_what, mission, start) => {
    field(mission); start(); run(1.5); const kept = JSON.stringify(sim.G);
    Math.random = seeded(3); run(25); const whole = JSON.stringify(sim.G);
    sim.G = JSON.parse(kept); reopen(); Math.random = seeded(3); run(25); expect(JSON.parse(JSON.stringify(sim.G))).toEqual(JSON.parse(whole));
  });
});
