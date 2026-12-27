/** How often the scripted player gets the carts across, over a row of seeds that nobody picked. A change that makes the mission much harder shows here. */
import { expect, it } from 'vitest';
import { sim } from '../src/sim/state';
import { GaveUp, begin } from './support/player';
import { redota } from './support/uprising';

/** It plays by rote and loses some: 8 of these 15 were won when this was written. */
const SEEDS = [1, 2, 3, 4, 5], ENOUGH = 7;
it('The Redota is won with enough seeds, and at every difficulty', () => {
  const won = [0, 1, 2].map(difficulty => SEEDS.filter(seed => { begin(2, difficulty, seed); try { redota() } catch (e) { if (!(e instanceof GaveUp)) throw e } return !!sim.G.over?.win }));
  for (const w of won) expect(w.length).toBeGreaterThan(0);
  expect(won.flat().length, JSON.stringify(won)).toBeGreaterThanOrEqual(ENOUGH);
}, 300_000);
