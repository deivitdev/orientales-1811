/** The frame loop has to apply what the resolution governor decides. */
import { expect, it } from 'vitest';
import { byId } from './support/page';
import { frame } from '../src/loop/loop';
import { size } from '../src/render/camera';
import { view } from '../src/render/state';
import { session, sim } from '../src/sim/state';
import { play } from '../src/ui/session';

let t = 0;
/** Runs frames that take as long as `gap` says, in milliseconds. */
const run = (seconds: number, gap: () => number) => { for (const end = t + seconds * 1000; t < end;) { t += gap(); frame(t) } };
/** Pixels cost a lot, and effects too. */
const slow = () => 15 + 60 * view.res ** 2 + 10 * view.quality, fast = () => 1000 / 60;
const start = (mission: number) => { play(mission); byId('dlg').hidden = true; sim.G.foes = []; sim.G.dogs = [] };

it('lowers and restores the canvas and the effects with the frame rate', () => {
  size(); start(0);
  const full = byId('cv').width; expect(full).toBe(800 * 2);
  run(12, slow);
  expect(view.res).toBeLessThan(.55); expect(byId('cv').width).toBeCloseTo(full * view.res);
  run(8, slow);
  expect(view.quality).toBeLessThan(2);
  run(120, fast);
  expect([view.res, view.quality, byId('cv').width]).toEqual([1, 2, full]);
});

it('does not judge the game by a pause or by the time in the background', () => {
  let low = 1; const watch = (ms: number) => () => { low = Math.min(low, view.res); return ms };
  start(0); run(5, watch(1000 / 60));
  session.paused = true; run(20, watch(80)); session.paused = false;
  run(5, watch(1000 / 60)); t += 60_000; run(5, watch(1000 / 60));
  expect(low).toBe(1);
});

it('forgets a capped rate with another mission, not when the same one is tried again', () => {
  const lowest = (seconds: number) => { let low = 1; run(seconds, () => { low = Math.min(low, view.res); return 1000 / 30 }); return low };
  start(1); expect(lowest(14)).toBeLessThan(.55); expect(view.res).toBe(1);
  start(1); expect(lowest(14)).toBe(1);
  start(2); expect(lowest(14)).toBeLessThan(.55);
});
