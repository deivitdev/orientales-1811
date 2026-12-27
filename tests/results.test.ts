/** What must never be lost: a result, the texts of a campaign, and the progress of whoever played the published version. */
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { byId, fire, saved, setHidden, stored } from './support/page';
import { CAMPAIGNS } from '../src/data/campaigns';
import { LV } from '../src/data/levels';
import { frame } from '../src/loop/loop';
import { size } from '../src/render/camera';
import { ending } from '../src/render/scenes';
import { session, sim } from '../src/sim/state';
import { start } from '../src/start';
import { initDialogs } from '../src/ui/dialogs';
import { initInput } from '../src/ui/input';
import { autosave, handOver, initAutosave, load, play } from '../src/ui/session';
import { ui } from '../src/ui/state';
import { setScreen } from '../src/ui/title';
import { ALL, quiet } from './support/goals';

initDialogs(); initInput(); initAutosave();
let t = 0;
const frames = (seconds: number) => { for (const end = t + seconds * 1000; t < end;) { t += 1000 / 60; frame(t) } };
const box = () => byId('box').innerHTML, press = (i: number) => (byId('d' + i) as any).onclick(), prog = (p: object) => saved.set('or1811-prog', JSON.stringify(p));
/** A mission that is won in the next step. */
function almost(mission: number) {
  play(mission); byId('dlg').hidden = true; sim.G.foes = []; sim.G.dogs = []; const [x, y, w, h] = sim.L.exit;
  for (const o of sim.L.objs) if (!o.exit) sim.G.objs[o.id]!.done = 1; for (const u of sim.G.units) if (!u.npc) { u.x = x + w / 2; u.y = y + h / 2 } if (sim.L.herd) sim.G.herd = -1e3;
}
beforeEach(() => { saved.clear(); size(); byId('dlg').hidden = true; setScreen('title') });

describe('a won mission', () => {
  it.each(ALL)('%i is written down at once, before the ending scene, and only once', mission => {
    almost(mission); autosave(); expect(stored('game')).not.toBeNull(); frames(.1);
    expect(sim.G.over?.win).toBe(true); expect(byId('dlg').hidden).toBe(true); // the scene is still running
    const kept = stored('prog')[mission]; expect(kept.m).toBeGreaterThan(0);
    prog({}); autosave(); expect(stored('game')).toBeNull(); expect(stored('prog')).toEqual({}); // not a second time
    prog({ [mission]: kept }); frames(ending() + .5); expect(byId('dlg').hidden).toBe(false); expect(stored('prog')[mission]).toEqual(kept);
  });
  it('is written down by the kept game too, if the page closes in the same step', () => {
    quiet(0); setScreen('game'); sim.G.over = { win: true }; autosave(); expect(stored('prog')[0].m).toBeGreaterThan(0);
  });
  it('keeps the best of each difficulty, and a lost one changes nothing', () => {
    prog({ 1: { m: 4, by: { 1: 4 } } }); sim.dif = 1; almost(1); sim.G.kills = 3; frames(.1); expect(stored('prog')[1]).toEqual({ m: 4, by: { 1: 4 } });
    play(1); byId('dlg').hidden = true; sim.G.over = { win: false, why: ['', ''] }; frames(2); expect(stored('prog')[1]).toEqual({ m: 4, by: { 1: 4 } });
  });
});

describe('the introduction and the epilogue', () => {
  const tales = () => [...byId('cards').innerHTML.matchAll(/data-tale="(\w+)" data-c="(\d)"/g)].map(m => m[1] + m[2]), open = (tale: string, c = 1) => { const b = { dataset: { tale, c: String(c) }, closest: () => b }; byId('cards').fire('click', { target: b }) };
  it('are offered once they have been read or earned, and not before', () => {
    expect(tales()).toEqual([]); prog({ 0: { m: 1 }, 2: { m: 1 } }); setScreen('title'); expect(tales()).toEqual([]);
    prog({ 3: { m: 1 } }); setScreen('title'); expect(tales()).toEqual(['intro1']);
    prog({ 5: { m: 1 } }); setScreen('title'); expect(tales()).toEqual(['intro1', 'end1']);
    prog({}); saved.set('or1811-read', '{"3":1}'); setScreen('title'); expect(tales()).toEqual(['intro1']);
  });
  it('open the text, and lead back to the title', () => {
    open('intro'); for (const p of CAMPAIGNS[1]!.intro!) expect(box()).toContain(p[1]); expect(stored('read')).toEqual({ 3: 1 }); press(1); expect(ui.briefing).toBe(false);
    open('end'); for (const p of CAMPAIGNS[1]!.end!) expect(box()).toContain(p[1]); press(0); expect(ui.screen).toBe('title'); expect(ui.briefing).toBe(false);
  });
});

describe('a game kept in the middle of a mission by the published version', () => {
  const old = (m: number) => JSON.parse(readFileSync(new URL(`./fixtures/saves/published-${m}.json`, import.meta.url), 'utf8'));
  const PROG = { 0: { m: 3, by: { 1: 3 } }, 1: { m: 2, by: { 2: 2 } } };
  it.each([0, 1, 2])('mission %i starts again from its briefing, and says why; progress and honours stay', m => {
    saved.set('or1811-auto', JSON.stringify(old(m))); prog(PROG); setScreen('title'); expect(byId('cont').hidden).toBe(false);
    (byId('cont') as any).onclick(); expect(box()).toContain('Esta misión cambió'); expect(box()).toContain(LV[m]!.n[1]); expect(stored('auto')).toBeNull(); expect(stored('prog')).toEqual(PROG);
    press(0); expect(box()).toContain(LV[m]!.story[1]); press(0); expect(ui.screen).toBe('game'); expect(sim.G.lvl).toBe(m); expect(Object.keys(LV[m]!.team).every(k => sim.G.units.some(u => u.k === k))).toBe(true);
    byId('dlg').hidden = true; frames(3); expect(sim.G.over).toBeNull(); load(); frames(1); expect(sim.G.over).toBeNull();
  });
  it('is also recognised when a new version takes over an open page', () => { start(old(2)); expect(ui.screen).toBe('title'); expect(box()).toContain('Esta misión cambió') });
  it('one of this version goes on where it was', () => { play(2); byId('dlg').hidden = true; frames(3); autosave(); const T = sim.G.t; play(0); start(stored('game')); expect(sim.G.lvl).toBe(2); expect(sim.G.t).toBeCloseTo(T); expect(session.paused).toBe(true) });
});

describe('versions of the game that meet in one browser', () => {
  const newer = (change: object) => { play(2); setScreen('game'); autosave(); const d = { ...stored('game'), ...change }; saved.clear(); setScreen('title'); return d };
  const FUTURE: [string, () => object][] = [['a newer edition', () => newer({ v: 99 })], ['a mission that does not exist here', () => { const d = newer({}); d.G.lvl = 9; return d }], ['both', () => { const d = newer({ v: 99 }); d.G.lvl = 9; return d }]];
  it.each(FUTURE)('a kept game of %s stays as it is, and the player is asked to update', (_what, make) => {
    const text = JSON.stringify(make()); saved.set('or1811-game', text); setScreen('title'); expect(byId('cont').hidden).toBe(false);
    (byId('cont') as any).onclick(); expect(box()).toContain('versión más nueva'); expect(box()).toContain('Recargar'); expect(ui.screen).toBe('title');
    press(1); frames(1); fire('pagehide'); setHidden(true); setHidden(false); expect(saved.get('or1811-game')).toBe(text);
  });
  it.each(FUTURE)('one of %s that is handed over is put aside', (_what, make) => { const d = make(); start({ kept: d }); expect(box()).toContain('versión más nueva'); expect(stored('game')).toEqual(JSON.parse(JSON.stringify(d))) });
  it('starting a mission is what replaces it', () => { saved.set('or1811-game', JSON.stringify(newer({ v: 99 }))); play(0); autosave(); expect(stored('game').G.lvl).toBe(0) });
  it('the published version finds nothing of ours: neither kept in the browser nor handed over', () => {
    play(2); setScreen('game'); autosave(); expect(stored('auto')).toBeNull(); expect(stored('game').G.units.some((u: any) => u.k === 'z')).toBe(true); expect((handOver() as any).G).toBeUndefined();
    const T = sim.G.t; start(handOver()); expect(sim.G.t).toBe(T); expect(ui.screen).toBe('game');
  });
  it('a game of this version is offered before one that a tab with the published version keeps later, which is left alone', () => {
    const old = readFileSync(new URL('./fixtures/saves/published-1.json', import.meta.url), 'utf8');
    play(2); setScreen('game'); autosave(); saved.set('or1811-auto', old); setScreen('title'); expect(byId('cont').textContent).toContain(LV[2]!.n[1]); (byId('cont') as any).onclick(); expect(sim.G.lvl).toBe(2); expect(saved.get('or1811-auto')).toBe(old);
  });
});
