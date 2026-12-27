/** The six missions: every mission can be won, needs every hero, and never becomes unwinnable without saying so. */
import { beforeEach, describe, expect, it } from 'vitest';
import type { AbilityId, HeroId } from '../src/data/skills';
import { CAMPAIGNS } from '../src/data/campaigns';
import { LV } from '../src/data/levels';
import { AB } from '../src/data/skills';
import { newGame } from '../src/sim/game';
import { label, spot } from '../src/sim/goals';
import { free } from '../src/sim/alert';
import { hurt, knock } from '../src/sim/harm';
import { passages } from '../src/sim/map';
import { order } from '../src/sim/orders';
import { findPath } from '../src/sim/path';
import { sim } from '../src/sim/state';
import type { Order, Unit } from '../src/sim/types';
import { birdCall, explode } from '../src/sim/units';
import { PLAYS } from './support/crusade';
import { UPRISING } from './support/uprising';
import { A, ALL, B, C, DO, GOALS, foe, fulfilled, goal, guardOf, long, neededIn, put, quiet, ready, seconds, state, unit } from './support/goals';
import { begin } from './support/player';

describe('every mission can be won with real orders alone', () => {
  const plays: Record<number, () => void> = { ...UPRISING, ...PLAYS }, NAME = ['Easy', 'Normal', 'Hard'];
  /** Runs that the scripted player wins. It plays by rote, so it does not win with every seed. */
  const RUNS: Record<number, [number, number][]> = {
    0: [[0, 1], [1, 1], [1, 2], [1, 3], [2, 2]], 1: [[0, 1], [0, 2], [1, 1], [1, 2], [1, 4], [2, 3]], 2: [[0, 6], [1, 6], [1, 7], [2, 7]], // and tests/redota.test.ts
    3: [[0, 1], [0, 2], [1, 1], [1, 2], [1, 3], [2, 1], [2, 2]], 4: [[0, 1], [0, 2], [1, 1], [1, 2], [1, 3], [2, 1], [2, 2]], 5: [[0, 1], [0, 3], [1, 2], [1, 3], [1, 4], [2, 1], [2, 2]],
  };
  it.each(ALL.flatMap(m => RUNS[m]!.map(([d, seed]) => [m, NAME[d]!, seed, d] as const)))('mission %i on %s, seed %i', (mission, _name, seed, difficulty) => {
    begin(mission, difficulty, seed); plays[mission]!();
    expect(sim.G.over).toEqual({ win: true });
  }, 60_000);
});

describe('every hero is needed', () => {
  /** The objective nobody else can fulfil, by hero. */
  const ONLY: [number, HeroId, string][] = [[0, 'g', 'corral'], [0, 'n', 'drive'], [1, 's', 'plan'], [1, 'n', 'plan'], [1, 'j', 'guns'], [1, 'g', 'aide'], [1, 'j', 'powder'], [2, 'n', 'beacon'], [2, 'j', 'battery'], [2, 'z', 'raft'], [2, 'g', 'carts'], [C, 'j', 'arms'], [C, 'z', 'arms'],
    [A, 'n', 'sign'], [A, 'g', 'sarge'], [B, 's', 'scout'], [B, 's', 'key'], [B, 'j', 'bridge'], [C, 'n', 'bell'], [C, 's', 'door'], [C, 'g', 'chief'], [C, 'j', 'magazine']];
  it('in each mission of both campaigns', () => {
    for (const m of ALL) expect(new Set(ONLY.filter(o => o[0] === m).map(o => o[1]))).toEqual(new Set(Object.keys(LV[m]!.team)));
  });
  it.each(ONLY)('mission %i, %s: the technique works, and nothing the others can do replaces it (%s)', (mission, who, id) => {
    /** What does fulfil it. Where it takes two at once, nothing that one of them does alone is enough. */
    const TECHNIQUE: Record<string, (AbilityId | 'use')[]> = { corral: ['use'], drive: ['smoke'], plan: [], guns: ['use', 'sabotage'], aide: ['tie', 'grab'], powder: ['keg'], beacon: ['smoke'], battery: ['keg'], raft: [], carts: ['use'], arms: [], sign: ['call'], sarge: ['tie', 'grab'], scout: ['heal'], key: ['drug'], bridge: ['keg'], bell: ['arrow'], door: ['talk'], chief: ['tie', 'bolas', 'grab'], magazine: ['keg'] };
    ready(mission, id); DO[id]!(); seconds(long(id)); expect(state(id).done).toBe(1);
    // now everyone tries everything else, one order at a time, right beside it
    const o = ready(mission, id), guard = guardOf(o)[0];
    for (const u of Object.keys(sim.L.team) as HeroId[]) for (const k of ['use', 'loot', ...AB[u]] as (AbilityId | 'use')[]) {
      if (u === who && (TECHNIQUE[id]!.includes(k) || k === 'use' && id === 'sign')) continue; // here, using it is making the call
      // every kind of target the controls allow for this order
      const targets: object[] = k === 'use' || k === 'call' ? [{ obj: id }] : k === 'song' ? [{}] : k === 'smoke' ? [{ x: spot(o)!.x, y: spot(o)!.y }] : k === 'sabotage' ? [{ obj: id }, ...(sim.L.works ?? []).map((_, work) => ({ work }))] : k === 'keg' ? [{ x: spot(o)!.x + .9, y: spot(o)!.y + .9 }] : k === 'heal' ? [...(sim.L.scout ? [{ unit: 'scout' }] : []), { unit: u }] : [...(k === 'arrow' ? [{ obj: id }] : []), ...(guard ? [{ foe: guard }] : [])];
      for (const target of targets) {
        ready(mission, id); const at = spot(o)!, h = unit(u); put(h, at.x + .9, at.y + .9); h.inv.coin = 3;
        if (k === 'call') birdCall(h); else order(h, { k, ...target } as Order);
        seconds(8); expect([u, k, target, fulfilled(id)]).toEqual([u, k, target, false]);
      }
    }
  });
  it.each(GOALS)('mission %i does not end while "%s" is missing', (mission, id) => {
    quiet(mission); const rest = sim.L.objs.filter(o => !o.exit && o.id !== id).map(o => o.id);
    quiet(mission, neededIn(mission), rest); const [x, y, w, h] = sim.L.exit;
    for (const f of sim.G.foes) f.hold = 1e9;
    for (const u of sim.G.units) if (!u.npc) put(u, x + w / 2, y + h / 2);
    seconds(12); expect(sim.G.over).toBeNull();
    state(id).done = 1; seconds(12); expect(sim.G.over).toEqual({ win: true });
  });
});

describe('steps for two heroes', () => {
  it.each([[B, 'gate', 'j', 'f0', [21.6, 18.7]], [C, 'door', 'g', 'f7', [24.4, 26.2]]] as const)('mission %i, %s: only advance while Soledad holds the sentry', (mission, id, worker, sentry, side) => {
    const o = ready(mission, id); put(unit('s'), ...(mission === B ? [6, 12] : [6.8, 36]) as [number, number]); foe(sentry).ang = Math.PI / 2 * (mission === B ? 2 : -1);
    const work = () => { put(unit(worker), o.x! - (mission === B ? .8 : 0), o.y! + .8); order(unit(worker), { k: 'use', obj: id }) };
    work(); seconds(o.t! * 3); expect(state(id).p).toBe(0); expect(state(id).done).toBe(0);
    // with her there it does
    put(unit('s'), side[0], side[1]); order(unit('s'), { k: 'talk', foe: sentry }); seconds(2.5);
    const half = state(id).p; expect(half).toBeGreaterThan(0); expect(half).toBeLessThan(1);
    // she leaves, and it waits, without losing what was done
    order(unit('s'), { k: 'move', x: side[0], y: side[1] - (mission === B ? 3 : 2.5) }); seconds(3); foe(sentry).talk = null;
    const left = state(id).p; seconds(6); expect(state(id).p).toBe(left); expect(state(id).done).toBe(0); expect(left).toBeGreaterThanOrEqual(half);
  });
  it('the sentry who has to be seen at his post cannot be put out of the way instead', () => {
    quiet(C, ['f7']); put(unit('g'), 24.4, 26.4); order(unit('g'), { k: 'tie', foe: 'f7' }); seconds(4); expect(foe('f7').down).toBeNull();
  });
  it('the sergeant can only be taken once the bird call has drawn him out', () => {
    quiet(A, ['f0']); const s = foe('f0'); put(unit('g'), s.x - .8, s.y); order(unit('g'), { k: 'tie', foe: 'f0' }); seconds(3); expect(s.down).toBeNull();
    put(unit('n'), 21.5, 14.4); birdCall(unit('n')); expect(s.out).toBe(1); seconds(2);
    put(unit('g'), s.x - .6, s.y); order(unit('g'), { k: 'tie', foe: 'f0' }); s.st = 'patrol'; s.met = 0; seconds(2); expect(s.down).toBe('tied');
  });
});

describe('a mission that can no longer be won ends, and says why', () => {
  const ends = () => { seconds(1); expect(sim.G.over?.win).toBe(false); expect(sim.G.over!.why).toHaveLength(2) };
  it.each([[A, 'f0'], [B, 'f1'], [B, 'f0'], [C, 'f7'], [C, 'f8']] as const)('mission %i: guard %s is needed, so not even powder kills him, and he gets up again', (mission, id) => {
    quiet(mission, [id]); explode(foe(id)); expect(foe(id).down).toBe('out');
    for (const u of sim.G.units) put(u, 2, 2); seconds(95); expect(foe(id).down).toBeNull(); expect(sim.G.over).toBeNull(); expect(sim.G.kills).toBe(0);
  });
  it.each([[A, 'n', 'f0'], [B, 'j', 'f1'], [C, 'n', 'f7'], [C, 'j', 'f8']] as const)('mission %i: %s cannot shoot %s', (mission, k, id) => {
    quiet(mission, [id]); const u = unit(k), f = foe(id); put(u, f.x - 1.5, f.y); order(u, { k: k === 'n' ? 'arrow' : 'shot', foe: id }); seconds(2); expect(f.down).toBeNull();
  });
  it.each(ALL.flatMap(m => Object.keys(LV[m]!.team).map(k => [m, k] as const)))('mission %i: %s dies', (mission, k) => { quiet(mission, neededIn(mission)); hurt(unit(k), 99); ends() });
  it.each([[C, 'n', 'arrow', 'arrows'], [B, 's', 'heal', ''], [B, 's', 'drug', 'cana'], [B, 'j', 'keg', 'powder'], [C, 'j', 'keg', 'powder']] as const)('mission %i: %s has no %s left, and there is none to find', (mission, k, skill, item) => {
    quiet(mission, ['f0', 'f1', 'f7', 'f8']); const u = unit(k); u.ammo[skill] = 0;
    if (item) { seconds(.5); expect(sim.G.over).toBeNull(); // there is more to find
      for (const b of [...sim.G.loot, ...sim.G.bld]) b.items = b.items.filter(i => i !== item); for (const f of sim.G.foes) f.loot = f.loot.filter(i => i !== item) }
    ends();
  });
  it.each([[C, 'n', 'arrow', { foe: 'f3' }], [B, 's', 'drug', { foe: 'f0' }], [B, 's', 'heal', { unit: 'j' }]] as const)('mission %i: the last %s %s is kept for the objective', (mission, k, skill, target) => {
    quiet(mission, ['f0', 'f1', 'f3', 'f7', 'f8']); const u = unit(k), t = 'foe' in target ? foe(target.foe) : unit(target.unit); u.ammo[skill] = 1; put(u, t.x + .8, t.y);
    order(u, { k: skill, ...target } as Order); expect(u.ord).toBeNull(); seconds(2); expect(u.ammo[skill]).toBe(1);
  });
  it('but a prisoner who is found and freed can be taken again', () => {
    quiet(A, ['f0']); const s = foe('f0'); knock(s, 'tied'); seconds(1); free(s); expect(s.down).toBeNull(); seconds(1); expect(sim.G.over).toBeNull();
    s.st = 'patrol'; s.met = 0; s.path = []; s.out = 1; put(unit('g'), s.x - .6, s.y); order(unit('g'), { k: 'tie', foe: 'f0' }); seconds(1.5); expect(s.down).toBe('tied');
  });
});

describe.each(ALL)('the map of mission %i', mission => {
  const walks = (u: Unit, x: number, y: number, near: number) => { const p = findPath(u.x, u.y, x, y, u.k === 'n'), e = p.at(-1) ?? [u.x, u.y]; return Math.hypot(e[0] - x, e[1] - y) <= near };
  beforeEach(() => { sim.dif = 1; newGame(mission) });
  it('is no larger than the old ones allow', () => { expect(sim.M.w).toBeLessThanOrEqual(42); expect(sim.M.h).toBeLessThanOrEqual(40) });
  it('has everything within reach', () => {
    for (const p of sim.L.passages ?? []) state(p.obj).done = p.k === 'gate' ? 1 : 0; passages();
    const heroes = sim.G.units.filter(u => !u.npc), missing: string[] = [], check = (what: string, x: number, y: number, near: number, who = heroes) => { if (!who.some(u => walks(u, x, y, near))) missing.push(what) };
    for (const b of sim.G.loot) check(b.id, b.x, b.y, 1.15);
    for (const h of sim.G.haz) check(h.id, h.x, h.y, h.ty === 'wasps' ? 7 : 1.45);
    for (const w of sim.L.works ?? []) check(w.k, w.x, w.y, 1.45, heroes.filter(u => u.k === 'j'));
    for (const o of sim.L.objs) if (o.tune) check('song ' + o.id, o.tune.at[0], o.tune.at[1], o.tune.r, heroes.filter(u => u.k === 'z'));
    for (const b of sim.G.bld) check(b.id, b.x, b.y, .95);
    for (const o of sim.L.objs) if (!o.exit) { const s = o.x ? { x: o.x, y: o.y! } : spot(o)!; if (s) check(o.id, s.x, s.y, o.by?.k === 'arrow' ? 8 : o.blow ?? 1.45, heroes.filter(u => o.blow ? u.k === 'j' : !o.who || o.who.includes(u.k as HeroId))) }
    const [x, y, w, h] = sim.L.exit; for (const u of heroes) check('exit ' + u.k, x + w / 2, y + h / 2, Math.min(w, h) / 2, [u]);
    for (const f of sim.G.foes) if (f.route.length > 1) for (const q of f.route) { const p = findPath(f.x, f.y, q[0], q[1]), e = p.at(-1) ?? [f.x, f.y]; if (Math.hypot(e[0] - q[0], e[1] - q[1]) > .8) missing.push(f.id) }
    expect(missing).toEqual([]);
  });
  it('is closed until its gates are opened', () => {
    for (const p of sim.L.passages ?? []) { const i = p.at[1] * sim.M.w + p.at[0]; expect(sim.M.t[i]).toBe(p.k === 'gate' ? 'G' : 'b'); state(p.obj).done = 1; passages(); expect(sim.M.t[i]).toBe(p.then) }
  });
});

describe('objectives as the player reads them', () => {
  it('do not give away what is not known yet', () => {
    quiet(A, ['f0']); const pen = goal('horses'); expect(spot(pen)).toBeNull(); expect(label(pen)).toBe(pen.later);
    state('sarge').done = 1; expect(spot(pen)).toEqual({ x: pen.x, y: pen.y }); expect(label(pen)).toBe(pen.n);
  });
  it('follow the guard they are about, and then point at the place', () => {
    quiet(A, ['f0']); expect(spot(goal('sarge'))).toBe(foe('f0')); knock(foe('f0'), 'tied'); expect(spot(goal('sarge'))).toEqual({ x: 14.4, y: 19.6 });
  });
});

it('new missions come after the old ones, so that saves and progress stay valid', () => {
  expect(CAMPAIGNS.map(c => [c.from, c.to])).toEqual([[0, 2], [3, 5]]);
  expect(LV.map(l => l.n[0])).toEqual(['The King\'s horses', 'Eve of Las Piedras', 'The Redota', 'La Agraciada', 'The gates of Haedo', 'Santa Teresa']);
});
