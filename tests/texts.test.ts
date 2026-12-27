/** What the texts promise is what the rules do. */
import { afterEach, describe, expect, it } from 'vitest';
import { byId } from './support/page';
import { LV } from '../src/data/levels';
import { SKILL } from '../src/data/texts';
import { ITEMS } from '../src/data/items';
import { CLOUD, FUSE, LASTS } from '../src/data/tuning';
import { alarm } from '../src/sim/alert';
import { knock } from '../src/sim/harm';
import { spent } from '../src/sim/goals';
import { sim } from '../src/sim/state';
import { beaconLit } from '../src/render/scenes';
import { LOOK } from '../src/render/figures';
import type { Text } from '../src/core/i18n';
import { locale } from '../src/core/i18n';
import { brief } from '../src/ui/dialogs';
import { RULES2 } from '../src/ui/help';
import { B, C, foe, quiet, state } from './support/goals';

afterEach(() => { locale.lang = 'es' });
it('durations in both languages come from the rules', () => {
  const seconds = (t: Text, ...n: number[]) => { for (const s of t) expect(s.match(/\d+/g)!.map(Number)).toEqual(n) };
  seconds(SKILL.smoke, CLOUD.t); seconds(SKILL.keg, FUSE.short, FUSE.long); seconds(SKILL.bolas, LASTS.bolas); seconds(SKILL.drug, LASTS.caña); seconds(ITEMS.mate.d, LASTS.mate); seconds(ITEMS.uniform.d, LASTS.uniform); seconds(ITEMS.orders.d, LASTS.routes);
});
it('nowhere do listeners look only at Zorzal: they notice who comes very close', () => {
  const said = (lang: 'en' | 'es') => { locale.lang = lang; const q = lang === 'es' ? 1 : 0; return [SKILL.song[q]!, RULES2(), LV[2]!.hint![q]] };
  for (const t of said('en')) { expect(t).not.toMatch(/look only at him/); expect(t).toMatch(/very close/) }
  for (const t of said('es')) { expect(t).not.toMatch(/solo lo miran/); expect(t).toMatch(/muy cerca/) }
});
describe('reinforcements where an objective calls them', () => {
  const waves = (mission: number, boss: string, down: boolean) => { quiet(mission, [boss]); if (down) knock(foe(boss), 'tied'); alarm(20, 20); return sim.G.waves };
  it.each([[B, 'f11', 'Jardim'], [C, 'f8', 'comandante']] as const)('mission %i: none come while the commander is down, and his card says so', (mission, boss, name) => {
    expect(waves(mission, boss, false)).toBe(1); expect(waves(mission, boss, true)).toBe(0);
    brief(mission); const card = byId('box').innerHTML; expect(card).toContain(name); expect(card).toContain('Si lo atás antes de una alarma, no llegan refuerzos');
  });
});
it('the beacon and the bell go by what their objective says, not by its name', () => {
  quiet(2); expect(beaconLit()).toBe(true); state('beacon').done = 1; expect(beaconLit()).toBe(false); quiet(C); expect(spent('bell')).toBe(false); state('bell').done = 1; expect(spent('bell')).toBe(true);
});
it('Zorzal does not wear the colour of anybody else', () => {
  const rgb = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), all = LOOK as Record<string, { coat: string }>, mine = rgb(all.z!.coat);
  for (const [k, { coat }] of Object.entries(all)) if (k !== 'z') expect(Math.hypot(...rgb(coat).map((v, i) => v - mine[i]!)), k).toBeGreaterThan(75);
});
