/** Saving, loading and resuming, through the page's localStorage. */
import { beforeEach, describe, expect, it } from 'vitest';
import { byId, fire, saved, setHidden, stored } from './support/page';
import { session, sim } from '../src/sim/state';
import { update } from '../src/sim/game';
import { autosave, initAutosave, load, play, resume, save } from '../src/ui/session';
import { ui } from '../src/ui/state';
import { setScreen } from '../src/ui/title';

initAutosave();
const seconds = (n: number) => { for (let i = 0; i < n * 30; i++) update(1 / 30) };
beforeEach(() => { saved.clear(); setScreen('title') });

describe('quick save', () => {
  it('goes back to the moment it was made', () => {
    play(0); seconds(2); save();
    const then = structuredClone(sim.G);
    seconds(3); sim.G.units[0]!.hp = 1; load();
    expect(sim.G).toEqual(then);
    expect(sim.G).not.toBe(session.quick);
  });
});

describe('the game in progress', () => {
  it('is kept under the original key when the page is left, and can be resumed after a restart', () => {
    play(1); seconds(2); save(); seconds(1);
    fire('pagehide');
    expect([...saved.keys()]).toEqual(['or1811-auto']);
    const { G, quick } = stored('auto');
    expect(G.t).toBeCloseTo(3); expect(quick.t).toBeCloseTo(2);
    play(0); // anything else in memory
    resume(stored('auto'));
    expect(JSON.parse(JSON.stringify(sim.G))).toEqual(G);
    expect(sim.L).toBeDefined(); expect(sim.M.w).toBeGreaterThan(0);
    expect(ui.screen).toBe('game'); expect(session.paused).toBe(true);
    load(); expect(sim.G.t).toBeCloseTo(2);
  });
  it('is kept when the page goes to the background', () => {
    play(0); seconds(1); setHidden(true); setHidden(false);
    expect(stored('auto').G.t).toBeCloseTo(1);
  });
  it('is offered on the title screen', () => {
    play(2); autosave(); setScreen('title');
    expect(byId('cont').hidden).toBe(false);
  });
  it('is forgotten once the mission is over and the page is left', () => {
    play(0); autosave(); sim.G.over = { win: true };
    fire('pagehide');
    expect(stored('auto')).toBeNull();
  });
  it('is forgotten too when the mission had been resumed and ended before the next save', () => {
    play(0); autosave(); const old = stored('auto'); delete old.tab; saved.set('or1811-auto', JSON.stringify(old)); // from an older version
    play(1); resume(stored('auto')); sim.G.over = { win: false };
    fire('pagehide');
    expect(stored('auto')).toBeNull();
  });
  it('of another tab survives this one, which had finished its own', () => {
    play(0); autosave(); sim.G.over = { win: true }; setScreen('title');
    const other = JSON.stringify({ G: { lvl: 1, t: 99 }, quick: null, tab: 'other' });
    saved.set('or1811-auto', other);
    setHidden(true); fire('pagehide'); setHidden(false);
    expect(saved.get('or1811-auto')).toBe(other);
  });
});
