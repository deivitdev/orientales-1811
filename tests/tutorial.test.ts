/** The hints over the map, closed through their own button. */
import { beforeEach, expect, it } from 'vitest';
import { byId, saved, stored } from './support/page';
import { LV } from '../src/data/levels';
import { sim } from '../src/sim/state';
import { initInput } from '../src/ui/input';
import { play } from '../src/ui/session';
import { TU, tutShown, tutTick } from '../src/ui/tutorial';

initInput();
const gotIt = { dataset: { t: 'ok' }, closest() { return this } };
const ticks = () => { for (let i = 0; i < 3; i++) tutTick() };
beforeEach(() => { saved.clear(); TU.done.clear(); TU.on = true });

it.each(LV.map((l, i) => [l.n[0], i] as const))('"Got it" closes the hint of %s for good', (_name, m) => {
  play(m); ticks();
  const text = tutShown(), id = TU.cur!.s.id;
  expect(text).not.toBe('');
  byId('hud').fire('click', { target: gotIt }); ticks();
  expect(tutShown()).not.toBe(text); expect(TU.cur?.s.id).not.toBe(id);
  play(m); ticks(); expect(tutShown()).not.toBe(text); // nor on another try
  expect(stored('tut').done.length).toBe(1); expect(sim.G.lvl).toBe(m);
});
it('closing the hint of one mission does not close the one of the next', () => {
  play(3); ticks(); byId('hud').fire('click', { target: gotIt });
  play(4); ticks(); expect(TU.cur!.s.id).toBe('idea');
});
