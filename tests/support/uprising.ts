/** How each mission of 1811 is meant to be won, for the player in player.ts. */
import { sim } from '../../src/sim/state';
import { at, capture, lieLow, move, seconds } from './crusade';
import { GaveUp, alerted, attempt, arrived, dash, dist, done, give, go, hero, insist, send, steps, together, until } from './player';

const all = (...ks: string[]) => ks.every(k => arrived(k));
const via = (k: string, ...points: (readonly [number, number])[]) => { for (const [x, y] of points) go(k, x, y, .6, 300) };
const home = (x: number, y: number) => { for (const bold of [false, true]) { for (const u of sim.G.units) if (!u.npc) send(u.id, x, y, .7, bold); const t = sim.G.t; until('everyone home', () => !!sim.G.over || !bold && sim.G.t > t + 200, 400); if (sim.G.over) return } };

/** Smoke over the messenger, so that Cimarrón can free him in front of everybody; then the gate for Cimarrón, and smoke again for the herd. */
export function horses(): void {
  for (const [k, y] of [['g', 13.6], ['n', 12.6]] as const) via(k, [17.6, 31], [28, 30], [29.5, 20.5], [32.4, y]);
  const away = ([x, y]: readonly [number, number], calm: number) => () => steps(
    [() => give(hero('n'), { k: 'smoke', x: 30.6, y: 11 }), () => !!sim.G.smoke?.length],
    [() => { hero('g').low = 0; give(hero('g'), { k: 'use', obj: 'free' }) }, () => done('free')],
    [() => ['g', 'm', 'n'].forEach((k, i) => move(k, x + i * .5, y + .5 - i * .4)()), () => ['g', 'm', 'n'].every(k => dist(hero(k), { x: x + .5, y }) < 1.6)],
    [() => { for (const u of sim.G.units) u.low = 1 }, seconds(calm)])();
  for (let k = 0; k < 12 && !done('free'); k++) together('the messenger', [away([27.5, 30.2], 12), away([29, 20.5], 12)], 40);
  send('m', 28, 30.4, 1); send('n', 27, 29.6, 1); go('g', 28, 30, 1); send('m', 17.6, 31, 1); send('n', 18.6, 30.4, 1); go('g', 18.6, 31, 1); until('all by the corral', () => all('m', 'n', 'g'), 200);
  for (let k = 0; k < 12 && !done('drive'); k++) {
    go('g', 18.7, 21, .8);
    dash('the gate', 'g', { k: 'use', obj: 'corral' }, 'corral', { x: 18.4, y: 20.6 }, 300, 3);
    send('g', 15.4, 30.4, 1); until('away from the horses', () => arrived('g'), 40);
    insist('the smoke', 'n', () => ({ k: 'smoke', x: 22.5, y: 24.6 }), () => done('drive'), 30, 1);
  }
  home(4.4, 5.4);
}
/** The guns behind their guard's back, the plans under the smoke, Rosales on his round, and the powder at the end from the south, where nobody comes. */
export function piedras(): void {
  via('j', [6, 28.5], [6, 26]);
  dash('the howitzers', 'j', { k: 'use', obj: 'guns' }, 'guns', { x: 5.6, y: 27 }, 300, 3);
  via('j', [6, 28.5], [6, 35]);
  via('g', [11.5, 33.6], [16.4, 33]); capture(0, 16, 34.4, [16.4, 33]); lieLow();
  capture(12, 17, 33.8, [17.6, 33]); if (!done('aide')) throw new GaveUp('Rosales got away'); lieLow();
  via('g', [12, 34], [6, 35]);
  for (let k = 0; k < 8 && !done('plan'); k++) {
    via('n', [12, 34], [17.4, 34.2]); go('s', 23.6, 33.6, .8, 300); hero('s').low = 1;
    together('the plans', [[20.6, 25], [23.6, 33.6], [36, 36.6]].map(([x, y]) => () => steps(
      [move('n', 27.4, 33.6), at('n', 27.4, 33.6, .7)], [() => give(hero('n'), { k: 'smoke', x: 29.6, y: 27.6 }), () => !!sim.G.smoke?.length],
      [() => { hero('s').low = 0; give(hero('s'), { k: 'use', obj: 'plan' }); give(hero('n'), { k: 'move', x: 18.4, y: 34.6, run: true }) }, () => done('plan')],
      [move('s', x!, y!), at('s', x!, y!)], [() => { hero('s').low = hero('n').low = 1 }, seconds(8)])()), 36, 300, true);
    lieLow();
  }
  hero('s').low = 0; go('s', 6, 36, 1, 300);
  via('n', [17.4, 34.2], [6, 35]);
  for (const k of ['s', 'g', 'n']) via(k, [6, 28.5], [4.4, 22.6], [5, 14.5], [4.4, 7]);
  via('j', [12, 34], [17.4, 34.2], [25.4, 34], [35.6, 36]);
  dash('the powder', 'j', { k: 'keg', x: 36.2, y: 31.2 }, () => sim.G.kegs.length > 0, { x: 34.4, y: 36.6 }, 300, 1.5, true);
  give(hero('j'), { k: 'move', x: 24, y: 36.4, run: true });
  until('the blast', () => done('powder'), 60); until('the alarm to pass', () => !alerted(), 200); lieLow();
  via('j', [25.4, 34], [17.4, 34.2]);
  via('j', [12, 34], [6, 28.5], [4.4, 22.6], [5, 14.5]); home(4.4, 5.4);
}
/** Smoke at the beacon from the river side, the song while the raft is untied, the battery, and a clear road for the carts. */
export function redota(): void {
  const south = [[30, 37], [24, 35.6], [20, 34]] as const, landing = [14.6, 24.4] as const, spot = [17.8, 15.7] as const, rest = [15.5, 9.6] as const;
  via('n', ...south, [11, 36], [10, 26], [10, 10], [13, 10], [16.6, 6.6], [20.4, 4.8]);
  insist('the lookout', 'n', () => ({ k: 'smoke', x: 24.5, y: 6.6 }), () => done('beacon'), 120, 6);
  via('n', [9, 12], [4.5, 18.6]); via('z', ...south);
  for (let k = 0; k < 10 && !done('raft'); k++) {
    go('n', 4.5, 18.6); go('z', 19.6, 33.6, .8, 300); until('rested', () => !(hero('z').rest! > 0) && !alerted(), 200);
    attempt('the raft', steps([move('z', ...landing), at('z', ...landing, .6)],
      [() => { hero('z').low = 0; give(hero('z'), { k: 'song' }); give(hero('n'), { k: 'use', obj: 'raft' }) }, () => done('raft')],
      [move('z', ...rest), at('z', ...rest)], [() => { hero('z').low = 1; hero('n').low = 1 }, seconds(6)]), 45, 120, true);
  }
  via('j', [30, 37], [24, 35.6], [19.6, 33.6]);
  dash('the battery', 'j', { k: 'keg', x: 16.6, y: 30.9 }, () => sim.G.kegs.length > 0, { x: 22, y: 34.6 }, 300, 1.5, true);
  give(hero('j'), { k: 'move', x: 36, y: 36.4, run: true });
  until('the blast', () => done('battery'), 30); until('the alarm to pass', () => !alerted(), 200); lieLow();
  via('j', [36, 36]);
  via('g', [35.6, 25.4]); capture(0, 35, 24.8, [35, 24.6]); go('g', 37, 33.4); go('z', ...spot); go('n', 5.6, 19.6); lieLow(); until('rested', () => !(hero('z').rest! > 0), 60);
  // everybody by the landing looks at the singer while the carts go by, and the others walk behind them
  const start = (bend: number) => [[() => { hero('g').low = 0; give(hero('g'), { k: 'use', obj: 'carts' }) }, () => !!sim.G.objs.carts!.go], [() => { hero('g').low = 1 }, () => hero('c0').y < bend]] as [() => void, () => boolean][];
  const follow = () => { move('g', 12.6, 18.4)(); move('j', 12.6, 20.2)(); give(hero('n'), { k: 'move', x: 11.6, y: 19.4 }) };
  together('the carts', [...[21.5, 24.5].map(bend => () => steps(...start(bend), [() => give(hero('z'), { k: 'song' }), () => hero('c0').x < 28], [follow, () => hero('g').x < 19 && hero('j').x < 19], [move('z', 13, 19), () => !!sim.G.over?.win])()),
    ...[21.5, 28].map(bend => () => steps(...start(bend), [() => give(hero('z'), { k: 'song' }), () => done('carts')])())], 60, 300, true);
  until('the carts', () => done('carts') || !!sim.G.over, 120); if (!sim.G.over) { lieLow(); send('g', 31, 28.6); send('j', 29.2, 26.8); until('both by the road', () => all('g', 'j'), 200); lieLow();
    home(12.4, 18.6) }
}
export const UPRISING: Record<number, () => void> = { 0: horses, 1: piedras, 2: redota };

