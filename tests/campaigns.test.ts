/** The two campaigns on the page: what is open, what comes next, and saving in the middle of the new objectives. */
import { beforeEach, describe, expect, it } from 'vitest';
import { byId, saved, stored } from './support/page';
import { CAMPAIGNS, isOpen } from '../src/data/campaigns';
import { LV } from '../src/data/levels';
import { SONGS, parseSong } from '../src/audio/songs';
import { session, sim } from '../src/sim/state';
import { finishScreen } from '../src/ui/dialogs';
import { autosave, load, play, resume, save } from '../src/ui/session';
import { ui } from '../src/ui/state';
import { setScreen } from '../src/ui/title';
import { TU, tutTick } from '../src/ui/tutorial';
import { ALL, DO, GOALS, NEW, long, quiet, ready, seconds, state } from './support/goals';

beforeEach(() => { saved.clear(); session.sel = []; setScreen('title') });
const press = (i: number) => (byId('d' + i) as any).onclick(), box = () => byId('box').innerHTML;
const cards = () => [...byId('cards').innerHTML.matchAll(/data-l="(\d)" (disabled)?/g)].map(m => !m[2]);

describe('the title', () => {
  it('groups the missions by campaign, and the second one is open from the start', () => {
    expect(byId('cards').innerHTML.match(/<section>/g)).toHaveLength(2);
    for (const c of CAMPAIGNS) expect(byId('cards').innerHTML).toContain(c.n[1]);
    expect(cards()).toEqual([true, false, false, true, false, false]);
  });
  it('opens the missions of each campaign in order', () => {
    saved.set('or1811-prog', JSON.stringify({ 0: { m: 1 }, 3: { m: 2 } })); setScreen('title');
    expect(cards()).toEqual([true, true, false, true, true, false]);
  });
  it('keeps the progress of players who only know the first campaign', () => {
    const old = { 0: { m: 4, by: { 1: 4 } }, 1: { m: 2, by: { 1: 2 } }, 2: { m: 3, by: { 2: 3 } } };
    expect(LV.map((_, i) => isOpen(i, old))).toEqual([true, true, true, true, false, false]);
  });
});

describe('after a mission', () => {
  const win = (i: number) => { play(i); sim.G.over = { win: true }; finishScreen() };
  it.each([[0, 1], [1, 2], [3, 4], [4, 5]])('%i comes the briefing of %i', (i, next) => {
    win(i); expect(box()).toContain(LV[i]!.fin[1]); expect(stored('prog')[i].m).toBeGreaterThan(0);
    press(0); expect(box()).toContain(LV[next]!.story[1]); expect(ui.screen).toBe('title');
  });
  it('the last of 1811 leads to the opening of 1825, and only then to its first briefing', () => {
    win(2); expect(box()).toContain('Siguiente campaña'); press(0);
    for (const p of CAMPAIGNS[1]!.intro!) expect(box()).toContain(p[1]); expect(box()).not.toContain(LV[3]!.story[1]);
    press(0); expect(box()).toContain(LV[3]!.story[1]);
  });
  it('a mission that was won is not offered to continue', () => {
    play(5); setScreen('game'); autosave(); expect(stored('game').G.lvl).toBe(5);
    sim.G.over = { win: true }; finishScreen(); expect(stored('game')).toBeFalsy(); press(0); expect(byId('cont').hidden).toBe(true);
  });
  it('the last of 1825 leads to the epilogue, and then to the title', () => {
    win(5); expect(box()).not.toContain('Siguiente'); press(0);
    for (const p of CAMPAIGNS[1]!.end!) expect(box()).toContain(p[1]);
    press(0); expect(ui.screen).toBe('title'); expect(ui.briefing).toBe(false);
  });
});

describe('saving in the middle of an objective', () => {
  /** A copy of the mission with the objective half done. */
  function halfway(mission: number, id: string) {
    ready(mission, id); DO[id]!(); for (let i = 0; i < 400 && !(sim.G.units.some(u => u.act) || sim.G.kegs.length); i++) seconds(1 / 30);
    seconds(.3); expect(state(id).done).toBe(0);
  }
  it.each(GOALS)('mission %i, %s: a quick save goes on from there', (mission, id) => {
    halfway(mission, id); save(); seconds(long(id)); expect(state(id).done).toBe(1); const first = [...sim.M.t];
    load(); expect(state(id).done).toBe(0); seconds(long(id)); expect(state(id).done).toBe(1); expect(sim.M.t).toEqual(first);
  });
  it.each(GOALS)('mission %i, %s: so does the game kept in the browser', (mission, id) => {
    halfway(mission, id); setScreen('game'); session.quick = null; autosave(); const kept = stored('game');
    play(0); resume(kept); expect(sim.G.lvl).toBe(mission); expect(state(id).done).toBe(0);
    seconds(long(id)); expect(state(id).done).toBe(1);
  });
  it.each(NEW)('mission %i: what was opened or destroyed stays so', mission => {
    for (const p of LV[mission]!.passages ?? []) {
      quiet(mission, [], [p.obj]); save(); quiet(mission); expect(sim.M.t[p.at[1] * sim.M.w + p.at[0]]).not.toBe(p.then); load();
      expect(sim.M.t[p.at[1] * sim.M.w + p.at[0]]).toBe(p.then);
    }
  });
});

it('the new idea of each mission is said once', () => {
  TU.done.clear();
  for (const m of ALL.filter(m => !LV[m]!.tutorial)) { play(m); TU.cur = null; tutTick(); expect(TU.cur!.s.t()).toBe(LV[m]!.hint); TU.done.add('idea' + m); TU.cur = null; tutTick(); expect(TU.cur?.s.id).not.toBe('idea') }
});

it('every mission has its own music, and each melody lasts exactly one round', () => {
  expect(new Set(LV.map(l => l.song)).size).toBe(LV.length);
  for (const l of LV) expect(SONGS).toHaveProperty(l.song);
  for (const [k, song] of Object.entries(SONGS)) { const s: any = parseSong(song); expect([k, s.melLen]).toEqual([k, s.len]) }
});

it('every text of the new missions is in both languages, and every source has an address', () => {
  const pairs = (v: unknown, path: string): void => {
    if (Array.isArray(v) && typeof v[0] === 'string' && /[a-z] [a-z]/i.test(v[0]) && !path.includes('.src')) { expect([path, v.length]).toEqual([path, 2]); expect(v[1]).toBeTruthy() }
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) pairs(x, path + '.' + k);
  };
  for (const m of ALL) { pairs(LV[m], String(m)); for (const s of LV[m]!.src ?? []) expect(s[1]).toMatch(/^[a-z0-9.]+\.[a-z]+\/.+/) }
});
