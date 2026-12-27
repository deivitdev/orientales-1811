/** What a won mission is worth, written down at the moment it is won. */
import type { Text } from '../core/i18n';
import type { Game } from '../sim/types';
import { store } from '../core/store';
import { honour } from '../sim/goals';
import { sim } from '../sim/state';
import { tutOff } from './tutorial';

export const prog = (): Record<number, { m: number; by?: Record<number, number> }> => store.get('prog', {});
/** The four honours: whether each one was earned, and what it is called. */
export function honours(): [boolean, Text][] {
  const { G, L } = sim, loud = L.objs.some(q => q.blow), minutes = L.par / 60;
  return [
    [!G.kills, ['Clemency for the defeated: no enemy killed', 'Clemencia para los vencidos: ningún enemigo muerto']],
    [!G.alarms || loud && G.alarms <= 1, loud ? ['Shadow: at most one alarm', 'Sombra: una alarma como máximo'] : ['Shadow: no alarms', 'Sombra: sin alarmas']],
    [G.t < L.par, [`Swift: under ${minutes} minutes`, `Veloz: menos de ${minutes} minutos`]],
    [!!honour().ok, honour().n],
  ];
}
let last: Game | null = null;
/** Keeps the result of a won mission, once. The ending scene runs afterwards, and the page may be closed during it. */
export function record(): void {
  const { G } = sim; if (!G?.over?.win || last === G) return;
  last = G;
  const p = prog(), old = p[G.lvl], by = old?.by || (old ? { 1: old.m } : {}), m = honours().filter(h => h[0]).length;
  by[G.dif] = Math.max(m, by[G.dif] || 0); p[G.lvl] = { m: Math.max(m, old?.m || 0), by };
  store.set('prog', p); if (sim.L.tutorial) tutOff();
}
