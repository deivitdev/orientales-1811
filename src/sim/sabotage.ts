/** What Joaquín can ruin without a sound, apart from the objectives, and what it changes. */
import type { Text } from '../core/i18n';
import type { Work } from './types';
import { say } from './host';
import { fx } from './rules';
import { sim } from './state';

const DONE: Record<Work['k'], Text> = {
  alarm: ['The alarm barrel is soaked: no alarm will bring help', 'El barril de alarma quedó empapado: ninguna alarma va a traer ayuda'],
  arms: ['The muskets are damp: half of their shots will fail', 'Los fusiles quedaron húmedos: la mitad de los tiros va a fallar'],
};
export const works = (): Work[] => sim.L.works ?? [];
export const isRuined = (n: number): boolean => !!sim.G.ruined?.includes(n);
/** Whether something of this kind is ruined in this mission. */
export const ruined = (k: Work['k']): boolean => !!sim.G.ruined?.some(n => works()[n]?.k === k) || sim.L.objs.some(o => o.ruins === k && !!sim.G.objs[o.id]!.done);
export function ruin(n: number): void { const w = works()[n]!; if (isRuined(n)) return; (sim.G.ruined ??= []).push(n); fx('snip', { x: w.x, y: w.y }); say(DONE[w.k]) }
