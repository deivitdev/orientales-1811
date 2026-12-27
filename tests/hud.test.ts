/** The skill buttons under the map. */
import { expect, it } from 'vitest';
import { byId } from './support/page';
import { locale } from '../src/core/i18n';
import { ABI, DROP } from '../src/data/skills';
import { newGame } from '../src/sim/game';
import { unit } from '../src/sim/rules';
import { session, sim } from '../src/sim/state';
import { dropBody } from '../src/sim/units';
import { hud } from '../src/ui/hud';

const carryButton = () => { hud(); return byId('acts').innerHTML.match(/<button data-a="grab".*?<\/button>/s)![0] };

it('the carry button offers to drop while a body is carried, and goes back after', () => {
  locale.lang = 'en'; newGame(0); session.sel = ['g'];
  const g = unit('g')!, foe = sim.G.foes[0];
  expect(carryButton()).toContain('>Carry<'); expect(carryButton()).toContain(ABI.grab.ic);
  foe.down = 'tied'; foe.carried = 1; g.carry = foe.id;
  const drop = carryButton();
  expect(drop).toContain('>Drop<'); expect(drop).toContain(DROP.ic); expect(drop).not.toContain('Carry'); expect(drop).not.toContain('disabled');
  dropBody(g);
  expect(carryButton()).toContain('>Carry<');
});
