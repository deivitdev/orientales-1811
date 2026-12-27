/** Smoke, songs and powder do not replace care: whoever runs straight to each place, using them as soon as they can, does not get through. */
import { expect, it } from 'vitest';
import { sim } from '../src/sim/state';
import { update } from '../src/sim/game';
import { order } from '../src/sim/orders';
import { goal } from './support/goals';
import { begin } from './support/player';
const u = (k: string) => sim.G.units.find(q => q.id === k)!;
const wait = (w: () => unknown, s = 60) => { for (let i = 0; i < s * 30 && !sim.G.over && !w(); i++) update(1 / 30) };
const dash = (k: string, x: number, y: number, near = 1.2) => { order(u(k), { k: 'move', x, y, run: true }); wait(() => Math.hypot(u(k).x - x, u(k).y - y) < near || !u(k).path.length) };
const use = (k: string, o: any, id: string, s = 40) => { for (let i = 0; i < 4 && !sim.G.over && !sim.G.objs[id].done; i++) { order(u(k), o); wait(() => sim.G.objs[id].done || !u(k).ord && !u(k).act && !sim.G.kegs.length, s) } };
const smoke = (x: number, y: number) => { order(u('n'), { k: 'smoke', x, y }); wait(() => sim.G.smoke?.length, 40) };
const exit = () => { const [x, y, w, h] = sim.L.exit; for (const q of sim.G.units) if (!q.npc) order(q, { k: 'move', x: x + w / 2, y: y + h / 2, run: true }); wait(() => 0, 120) };
const RUSH: Record<number, Record<string, () => void>> = {
  0: { 'one thing after another': () => { use('g', { k: 'use', obj: 'free' }, 'free'); use('g', { k: 'use', obj: 'corral' }, 'corral'); use('n', { k: 'smoke', x: 22.5, y: 24.6 }, 'drive'); exit() },
    'the herd first': () => { dash('n', 22.5, 19); use('g', { k: 'use', obj: 'corral' }, 'corral'); use('n', { k: 'smoke', x: 22.5, y: 24.6 }, 'drive'); use('g', { k: 'use', obj: 'free' }, 'free'); exit() },
    'smoke over the messenger': () => { smoke(30.5, 11.5); use('g', { k: 'use', obj: 'free' }, 'free'); use('g', { k: 'use', obj: 'corral' }, 'corral'); use('n', { k: 'smoke', x: 22.5, y: 24.6 }, 'drive'); exit() } },
  1: { 'one thing after another': () => { use('j', { k: 'use', obj: 'guns' }, 'guns'); dash('s', 30.4, 27.2); order(u('s'), { k: 'use', obj: 'plan' }); use('n', { k: 'smoke', x: 29.6, y: 27.6 }, 'plan'); order(u('g'), { k: 'bolas', foe: 'f12' }); wait(() => !u('g').ord && !u('g').act); order(u('g'), { k: 'tie', foe: 'f12' }); wait(() => !u('g').ord && !u('g').act); order(u('g'), { k: 'grab', foe: 'f12' }); wait(() => u('g').carry); use('g', { k: 'use', obj: 'aide' }, 'aide'); use('j', { k: 'keg', x: goal('powder').x, y: goal('powder').y! + 1 }, 'powder'); exit() } },
  2: { 'the song first': () => { dash('z', 17, 19.8); order(u('z'), { k: 'song' }); use('n', { k: 'use', obj: 'raft' }, 'raft'); use('n', { k: 'smoke', x: 24.5, y: 6.6 }, 'beacon'); use('j', { k: 'keg', x: 16.4, y: 30.4 }, 'battery'); order(u('g'), { k: 'use', obj: 'carts' }); wait(() => sim.G.objs.carts.done, 200); exit() },
    'the blast first': () => { use('j', { k: 'keg', x: 16.4, y: 30.4, long: 1 }, 'battery'); wait(() => sim.G.alarm <= 0); use('n', { k: 'smoke', x: 24.5, y: 6.6 }, 'beacon'); dash('z', 17, 19.8); order(u('z'), { k: 'song' }); use('n', { k: 'use', obj: 'raft' }, 'raft'); order(u('g'), { k: 'use', obj: 'carts' }); wait(() => sim.G.objs.carts.done, 200); exit() } },
  5: { 'one thing after another': () => { use('n', { k: 'arrow', obj: 'bell' }, 'bell'); dash('s', 24.4, 26.2); order(u('s'), { k: 'talk', foe: 'f7' }); use('g', { k: 'use', obj: 'door' }, 'door'); order(u('g'), { k: 'bolas', foe: 'f8' }); wait(() => !u('g').ord && !u('g').act); order(u('g'), { k: 'tie', foe: 'f8' }); wait(() => !u('g').ord && !u('g').act); order(u('g'), { k: 'grab', foe: 'f8' }); wait(() => u('g').carry); use('g', { k: 'use', obj: 'chief' }, 'chief'); dash('z', 21.8, 23); order(u('z'), { k: 'song' }); use('j', { k: 'use', obj: 'arms' }, 'arms'); use('j', { k: 'keg', x: 30.5, y: 25.6 }, 'magazine'); exit() } },
};
it.each(Object.entries(RUSH).flatMap(([m, ways]) => Object.keys(ways).map(name => [+m, name] as const)))('mission %i: %s', (mission, name) => {
  for (const difficulty of [0, 1]) for (let seed = 1; seed <= 4; seed++) { begin(mission, difficulty, seed); RUSH[mission]![name]!(); expect([difficulty, seed, !!sim.G.over?.win]).toEqual([difficulty, seed, false]);
    // and it is the guards who stop them, not a script that got stuck
    expect([difficulty, seed, sim.G.alarms > 0 || sim.G.over?.win === false]).toEqual([difficulty, seed, true]) }
});
