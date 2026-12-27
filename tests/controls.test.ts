/** The missions and the new abilities as a person plays them: choosing heroes, pressing buttons and clicking on the map. */
import { beforeEach, describe, expect, it } from 'vitest';
import { byId, saved, stored } from './support/page';
import { locale } from '../src/core/i18n';
import type { AbilityId, HeroId } from '../src/data/skills';
import { LV } from '../src/data/levels';
import { AB } from '../src/data/skills';
import { center, size, toScr } from '../src/render/camera';
import { connectHost } from '../src/sim/host';
import { FUSE } from '../src/data/tuning';
import { reserved, spot } from '../src/sim/goals';
import { runPlan } from '../src/sim/orders';
import { smoky } from '../src/sim/smoke';
import { session, sim } from '../src/sim/state';
import { click, pick, setFuse, skill } from '../src/ui/commands';
import { hud } from '../src/ui/hud';
import { ui } from '../src/ui/state';
import { look } from '../src/ui/tips';
import { setScreen } from '../src/ui/title';
import { field, guard, hero, run } from './support/field';
import { ALL, B, DO, GOALS, foe, fulfilled, goal, guardOf, long, put, quiet, ready, seconds, state, unit } from './support/goals';

const said: string[] = [];
connectHost({ message: t => { said.push(t[0]) }, mapChanged() {}, groundChanged() {}, missionReset() {}, forget() {} });
beforeEach(() => { saved.clear(); locale.lang = 'en'; size(); setScreen('game'); Object.assign(session, { sel: [], mode: null, planning: false, paused: false }); setFuse(false); said.length = 0 });

/** Clicks on a place of the map, wherever the camera has to go for it. */
const clickAt = (x: number, y: number, o = {}) => { center({ x, y }); click(...toScr(x, y) as [number, number], o) };
const tip = (x: number, y: number) => { center({ x, y }); return look(...toScr(x, y) as [number, number])?.html ?? '' };
const at = (id: string) => { const s = spot(goal(id))!; clickAt(s.x, s.y) }, onFoe = (id: string) => { const f = foe(id); center(f); click(...toScr(f.x, f.y, f.down ? 0 : 20) as [number, number]) };
/** While planning, time stands still: the steps are only written down. */
const wait = (what: () => unknown) => { for (let i = 0; i < 200 && !session.planning && !what(); i++) seconds(1 / 30) };
const away = (x: number, y: number) => { wait(() => sim.G.kegs.length); clickAt(x, y, { run: true }) };
const bring = (f: string, id: string) => { pick('g'); skill('grab'); if (session.mode) onFoe(f); wait(() => unit('g').carry); if (session.planning) unit('g').plan!.push({ k: 'use', obj: id }); else at(id) };

/** How a person does it. Heroes and guards are where DO puts them. */
const HAND: Record<string, () => void> = {
  free: () => { pick('n'); at('free') }, corral: () => { pick('g'); at('corral') }, drive: () => { pick('n'); at('drive') },
  plan: () => { pick('s'); at('plan'); pick('n'); skill('smoke'); at('plan') },
  guns: () => { pick('j'); at('guns') }, aide: () => bring('f12', 'aide'),
  powder: () => { pick('j'); skill('keg'); clickAt(35, 30.4); away(35, 35.5) },
  beacon: () => { pick('n'); at('beacon') }, battery: () => { pick('j'); skill('keg'); clickAt(16.4, 30.4); away(22, 30) },
  raft: () => { pick('z'); skill('song'); pick('n'); at('raft') }, carts: () => { pick('g'); at('carts') },
  sign: () => { pick('n'); at('sign') }, sarge: () => bring('f0', 'sarge'), horses: () => { pick('g'); at('horses') }, fire: () => { pick('n'); at('fire') },
  scout: () => { pick('s'); at('scout') }, key: () => { pick('s'); skill('drug'); onFoe('f1') },
  gate: () => { pick('s'); onFoe('f0'); pick('j'); at('gate') }, bridge: () => { pick('j'); skill('keg'); clickAt(33.6, 18.2); away(29.5, 21) },
  bell: () => { pick('n'); at('bell') }, door: () => { pick('s'); onFoe('f7'); pick('g'); at('door') }, chief: () => bring('f8', 'chief'),
  arms: () => { pick('z'); skill('song'); pick('j'); at('arms') }, magazine: () => { pick('j'); skill('keg'); clickAt(30.5, 25.6); away(26.6, 27.5) },
};
/** With the button of the ability, for those that can also be done by clicking on the place. */
const BUTTON: Record<string, () => void> = {
  drive: () => { pick('n'); skill('smoke'); at('drive') }, beacon: () => { pick('n'); skill('smoke'); at('beacon') }, sign: () => { pick('n'); skill('call') },
  guns: () => { pick('j'); skill('sabotage') }, arms: () => { pick('z'); skill('song'); pick('j'); skill('sabotage') }, bell: () => { pick('n'); skill('arrow'); at('bell') },
  scout: () => { pick('s'); skill('heal'); at('scout') }, gate: () => { pick('s'); skill('talk'); onFoe('f0'); pick('j'); at('gate') },
};
/** Everything in place, and nobody with an order yet. */
function stage(mission: number, id: string) {
  ready(mission, id); DO[id]!(); for (const u of sim.G.units) Object.assign(u, { ord: null, act: null, path: [], queue: [], plan: [] });
  delete unit('n')?.cry; said.length = 0;
}

describe('every objective can be fulfilled with the mouse', () => {
  it('and none is left out', () => { expect(Object.keys(HAND).sort()).toEqual([...new Set(GOALS.map(g => g[1]))].sort()) });
  it.each(GOALS)('mission %i, %s', (mission, id) => { stage(mission, id); HAND[id]!(); seconds(long(id)); expect([said, state(id).done]).toEqual([expect.anything(), 1]) });
  it.each(GOALS.filter(g => BUTTON[g[1]]))('mission %i, %s: with the button of the ability', (mission, id) => { stage(mission, id); BUTTON[id]!(); expect(session.mode).toBeNull(); seconds(long(id)); expect([said, state(id).done]).toEqual([expect.anything(), 1]) });
  it.each(GOALS)('mission %i, %s: planned with time stopped, and nothing happens until the plan runs', (mission, id) => {
    stage(mission, id); session.planning = true; const before = JSON.stringify([sim.G.objs, sim.G.smoke, sim.G.kegs, sim.G.units.map(u => [u.ammo, u.song, u.cry, u.ord, u.act])]), events = sim.events.length;
    HAND[id]!(); expect(JSON.stringify([sim.G.objs, sim.G.smoke, sim.G.kegs, sim.G.units.map(u => [u.ammo, u.song, u.cry, u.ord, u.act])])).toBe(before); expect(sim.events.length).toBe(events);
    runPlan(); expect(session.planning).toBe(false); seconds(long(id)); expect([said, state(id).done]).toEqual([expect.anything(), 1]);
  });
});

describe('the new abilities, with their buttons', () => {
  const press = (k: string): AbilityId => { const u = unit(session.sel[0]!); expect(AB[u.k as HeroId]).toContain(k); skill(k); return k as AbilityId };
  it('smoke goes where the player clicks', () => { field(1); hero('n', 20, 20); pick('n'); press('smoke'); expect(session.mode).toBe('smoke'); clickAt(25, 20); run(2); expect(smoky(25, 20)).toBe(true) });
  it('the song starts at once, and the same button ends it', () => { field(2); hero('z', 20, 20); pick('z'); press('song'); run(.5); expect(unit('z').song).toBeGreaterThan(0); hud(); expect(byId('acts').innerHTML).toMatch(/data-a="song" aria-pressed="true"/); press('song'); run(.2); expect(unit('z').song).toBe(0); hud(); expect(byId('acts').innerHTML).toMatch(/data-a="song"[^>]*disabled/) });
  it.each([[false, FUSE.short], [true, FUSE.long]])('the keg gets the chosen fuse (long: %s), and the choice is remembered', (l, t) => {
    field(1); hero('j', 20, 20); pick('j'); setFuse(l); hud(); expect(byId('acts').innerHTML).toContain(`Powder keg ${t} s`);
    press('keg'); hud(); expect(byId('aim').hidden).toBe(false); expect(byId('aim').innerHTML).toContain(`data-f="${+l}" aria-pressed="true"`); expect(byId('aim').innerHTML).toContain(`data-f="${+!l}" aria-pressed="false"`);
    clickAt(20.5, 20); run(2); expect(sim.G.kegs[0]!.t).toBeGreaterThan(t - 2.1); expect(sim.G.kegs[0]!.t).toBeLessThan(t); expect(stored('fuse')).toBe(+l);
  });
  it.each([1, 2])('mission %i: what can be sabotaged is found with a click and with the button', mission => {
    for (const [n, w] of LV[mission]!.works?.entries() ?? []) for (const button of [true, false]) {
      quiet(mission); put(unit('j'), w.x, w.y + 1); pick('j'); expect([n, w, tip(w.x, w.y)]).toEqual([n, w, expect.stringContaining('Click to sabotage')]); if (button) skill('sabotage'); else clickAt(w.x, w.y); seconds(5); expect(sim.G.ruined).toEqual([n]); expect(tip(w.x, w.y)).toContain('ruined');
    }
  });
  it('the others are told whose work it is', () => { quiet(1); const w = sim.L.works![0]!; put(unit('g'), w.x, w.y + 1); pick('g'); clickAt(w.x, w.y); expect(said).toContain('Joaquín can ruin this') });
  it.each([['n', 'call', 1], ['z', 'song', 2]] as const)('%s: a planned %s waits for the plan to run', (k, a, mission) => {
    field(mission); hero(k, 20, 20); const f = guard('a', 23, 20); pick(k); session.planning = true; skill(a); expect(unit(k).plan).toEqual([{ k: a }]); expect(f.st).toBe('patrol'); expect(sim.events).toEqual([]);
    runPlan(); run(.3); expect(sim.events.some(e => e.k === a)).toBe(true);
  });
  it.each([[1, ['the howitzers', 'the alarm barrel', 'the muskets'], []], [2, ['the alarm barrel', 'the muskets'], ['howitzer', 'gun']], [B, ['the bar of the gates', 'the alarm barrel', 'the muskets'], ['howitzer', 'gun']]] as const)('mission %i: the sabotage prompt names what there is, and nothing else', (mission, there, not) => {
    quiet(mission); put(unit('j'), 1, 1); pick('j'); skill('sabotage'); expect(session.mode).toBe('sabotage'); const text = said.at(-1)!; for (const w of there) expect(text).toContain(w); for (const w of not) expect(text).not.toContain(w);
    sim.G.ruined = sim.L.works!.map((_, n) => n); for (const o of sim.L.objs) if (!o.exit) state(o.id).done = 1; session.mode = null; skill('sabotage'); expect(session.mode).toBeNull(); expect(said.at(-1)).toContain('nothing left to sabotage');
  });
  it('planned smoke, kegs and sabotage are written down with everything they need', () => {
    quiet(1); setFuse(true); session.planning = true; const w = sim.L.works![0]!;
    pick('n'); skill('smoke'); clickAt(12, 30); pick('j'); skill('keg'); clickAt(12, 34); clickAt(w.x, w.y);
    expect(unit('n').plan).toMatchObject([{ k: 'smoke' }]); expect(unit('j').plan).toMatchObject([{ k: 'keg', long: 1 }, { k: 'sabotage', work: 0 }]); expect(sim.G.kegs).toEqual([]);
  });
  it('each hero has all the buttons, whatever the mission', () => {
    for (const m of ALL) for (const k of Object.keys(LV[m]!.team) as HeroId[]) { quiet(m); pick(k); ui.hudKey = ''; hud(); for (const a of [...AB[k], 'loot', 'low']) expect([m, k, byId('acts').innerHTML]).toEqual([m, k, expect.stringContaining(`data-a="${a}"`)]) }
  });
});

describe('what the player is told', () => {
  it('the carts: what has to be done first, by click and by pointing at them', () => {
    quiet(2); pick('g'); expect(tip(38.4, 31.6)).toContain('First: Ñandú: smoke the lookout'); at('carts'); expect(said.at(-1)).toContain('First'); expect(state('carts').go).toBeFalsy();
    state('beacon').done = state('battery').done = 1; expect(tip(38.4, 31.6)).toContain('First: Ñandú: untie the raft'); expect(tip(38.4, 31.6)).not.toContain('battery');
    state('raft').done = 1; expect(tip(38.4, 31.6)).toContain('Click to do it');
  });
  it('the corporal: Soledad does not waste the caña on him before the scout is on his feet, planned or not', () => {
    for (const planned of [false, true]) { quiet(B, ['f1']); const f = foe('f1'), s = unit('s'), had = s.ammo.drug; put(s, f.x + 1, f.y); pick('s'); session.planning = planned; said.length = 0; skill('drug'); onFoe('f1'); if (planned) runPlan(); seconds(4); expect(said.join()).toContain('First: '); expect([f.down, s.ammo.drug]).toEqual([null, had]) }
  });
  it('a house with a soldier in it, when only the reserved caña is left', () => {
    quiet(B); const b = sim.G.bld.find(b => b.guard) ?? Object.assign(sim.G.bld[0]!, { guard: 1 }), s = unit('s'); s.ammo.drug = reserved('drug'); expect(s.ammo.drug).toBeGreaterThan(0);
    put(s, b.x, b.y); pick('s'); clickAt(b.x, b.y - 1); seconds(3); expect(b.known).toBe(1); expect(said.join()).toContain('Soledad should stay out'); expect(tip(b.x, b.y - 1)).toContain('Better not go in');
    clickAt(b.x, b.y - 1); seconds(3); expect(said.at(-1)).toContain('better not go in'); expect([s.in ?? null, s.hp, sim.G.foes.length, b.guard]).toEqual([null, 4, 0, 1]);
  });
  it.each(GOALS)('mission %i, %s: there is a marker, and pointing at it says what it needs', (mission, id) => {
    const o = ready(mission, id), s = spot(o)!; pick(o.who?.[0] ?? sim.G.units[0]!.id); expect(s).not.toBeNull(); if (guardOf(o).length && s !== o as object && sim.G.foes.includes(s as never)) return; expect(tip(s.x, s.y)).toMatch(/Objective|scout/);
  });
  it('a guard who stands on the marker does not keep Cimarrón from bringing his prisoner there', () => {
    stage(3, 'sarge'); const other = guard('x', goal('sarge').x! + .1, goal('sarge').y!); other.hold = 1e9; pick('g'); skill('grab'); wait(() => unit('g').carry); expect(unit('g').carry).toBe('f0'); at('sarge'); seconds(10); expect(state('sarge').done).toBe(1);
  });
  it('the carts leave the map as a place to go once they are moving', () => { ready(2, 'carts'); const { x, y } = goal('carts'); expect(tip(x!, y!)).toContain('Objective'); state('carts').go = 1; expect(spot(goal('carts'))).toBeNull(); expect(tip(x!, y!)).not.toContain('Objective') });
  it('fulfilled objectives leave the map', () => { ready(0, 'free'); state('free').done = 1; expect(fulfilled('free')).toBe(true); expect(tip(30.5, 11.5)).not.toContain('Objective') });
});
