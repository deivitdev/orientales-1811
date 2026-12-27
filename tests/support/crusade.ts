/** How each mission of 1825 is meant to be won, for the player in player.ts. */
import { birdCall, dropBody } from '../../src/sim/units';
import { foeById } from '../../src/sim/rules';
import { sim } from '../../src/sim/state';
import type { Foe, Order } from '../../src/sim/types';
import { alerted, arrived, banned, dash, dist, done, foe, foresee, give, go, hero, insist, quiet, send, steps, together, until, wait } from './player';

const free = (k: string) => { const u = hero(k); return !u.act && !u.ord };
/** Ties up a guard who comes close, when it can be done without anybody noticing. */
export function tie(id: string, seconds: number): boolean {
  const end = sim.G.t + seconds; let next = 0;
  until('tying', () => {
    const f = foeById(id)!, g = hero('g'); if (f.down === 'tied' || sim.G.t > end) return true;
    if (alerted() || !free('g') || sim.G.t < next) return false; next = sim.G.t + .3;
    for (const k of f.down || !g.ammo.bolas ? ['tie'] as const : ['tie', 'bolas'] as const) if (dist(g, f) < 7 && foresee(() => give(hero('g'), { k, foe: id }), 6, () => k === 'tie' ? foeById(id)!.down === 'tied' : !!foeById(id)!.down).found) { give(g, { k, foe: id }); break }
    return false;
  }, seconds + 60);
  return foeById(id)!.down === 'tied';
}
/** Picks a tied guard up and takes him to a place, putting him down when somebody comes. */
export function bring(f: Foe, x: number, y: number, obj: string): void {
  const g = hero('g');
  for (let k = 0; k < 6 && !done(obj) && f.down === 'tied'; k++) {
    insist('lifting', 'g', () => ({ k: 'grab', foe: f.id }), () => hero('g').carry === f.id || foeById(f.id)!.down !== 'tied', 90);
    send('g', x, y, .5); until('carrying', () => arrived('g') || g.carry !== f.id, 120);
    if (g.carry && !banned.has('g:grab')) dropBody(g);
    wait(.2);
  }
}
/** Call the sergeant out, tie him, carry him to the oven; round by the south to the pen; then the fire. */
export function agraciada(): void {
  const g = hero('g'), n = hero('n'), s = foe(0);
  send('g', 22.6, 17.4, .5); go('n', 4.5, 8.8);
  insist('countersign', 'n', () => banned.has('n:call') ? null : { k: 'use', obj: 'sign' }, () => done('sign'), 60);
  for (let k = 0; k < 8 && !done('sarge'); k++) {
    if (s.down !== 'tied') {
      send('n', 21.5, 14.4, .4); send('g', 22.6, 17.4, .5); until('both hidden', () => arrived('n', 'g'), 240); g.low = 1; n.low = 1;
      until('sergeant at his post', () => s.st === 'patrol' && dist(s, { x: 25.5, y: 18.2 }) < .6 && !alerted() && sim.G.foes.every(f => f === s || f.down || dist(f, n) > 7.3 && dist(f, g) > 5), 120);
      if (!banned.has('n:call')) birdCall(n);
      wait(2); if (!tie(s.id, 26)) continue;
    }
    bring(s, 14.9, 19.7, 'sarge');
  }
  send('n', 7.6, 30, .8); for (const [x, y] of [[17.4, 26.6], [18.4, 32.6], [29.4, 32], [38.4, 27.4], [38, 17]] as const) go('g', x, y, 1.7, 300);
  dash('pen', 'g', { k: 'use', obj: 'horses' }, 'horses', { x: 38.4, y: 16.6 }, 300);
  for (const [x, y] of [[38.4, 27.4], [29.4, 32], [18.4, 32.6]] as const) go('g', x, y, 1.7, 300);
  insist('fire', 'n', () => quiet(n, { x: 12.5, y: 27.4 }, 6) ? { k: 'use', obj: 'fire' } : null, () => done('fire'));
  send('g', 12.6, 30); send('n', 11.6, 30.6); until('everyone at the beach', () => !!sim.G.over, 300);
}
/** Heal the scout, drug the corporal, open the gates together, and leave the powder for last. */
export function haedo(): void {
  const sentry = foe(0), corporal = foe(1), w = sim.G.units.find(u => u.k === 'scout')!;
  insist('healing', 's', () => ({ k: 'heal', unit: w.id }), () => done('scout'), 120);
  for (const [x, y] of [[5.4, 24.8], [10.8, 29.6], [16.6, 28.6], [23, 24]] as const) go('j', x, y, 1.2, 300);
  dash('caña', 's', { k: 'drug', foe: corporal.id }, 'key', { x: 20.8, y: 18.4 }, 400, 16);
  for (let k = 0; k < 20 && !done('gate'); k++) {
    insist('talking', 's', () => ({ k: 'talk', foe: sentry.id }), () => foe(0).talk === 's', 300);
    insist('the bar', 'j', () => ({ k: 'use', obj: 'gate' }), () => done('gate') || foe(0).talk !== 's', 60, 14, true);
  }
  insist('through the gates', 'j', () => ({ k: 'move', x: 27.8, y: 12.6 }), () => dist(hero('j'), { x: 27.8, y: 12.6 }) < 1, 100, 6, true);
  insist('Soledad through the gates', 's', () => ({ k: 'move', x: 29.6, y: 24.6 }), () => dist(hero('s'), { x: 29.6, y: 24.6 }) < 1, 100, 12, true); send('s', 29.6, 24.6); until('Soledad outside', () => arrived('s'), 200);
  dash('powder', 'j', { k: 'keg', x: 33.9, y: 18.3 }, () => sim.G.kegs.length > 0, { x: 29.6, y: 25 }, 300, 5.5, true);
  until('the bridge', () => done('bridge'), 30); until('everyone in the woods', () => !!sim.G.over, 60);
}
export const seconds = (n: number) => { let t = 0; return () => { t ||= sim.G.t; return sim.G.t > t + n } };
export const at = (k: string, x: number, y: number, near = .8) => () => dist(hero(k), { x, y }) < near;
export const move = (k: string, x: number, y: number, run = false) => () => { hero(k).low = 0; give(hero(k), { k: 'move', x, y, run }) };
/** Ties a guard up and carries him into the grass, when the whole of it can be done unseen. */
export function capture(n: number, x: number, y: number, from: readonly [number, number], tries = 8): void {
  const id = 'f' + n, bagged = () => foeById(id)!.down === 'tied' && dist(foeById(id)!, { x, y }) < 1 && !hero('g').carry;
  for (let k = 0; k < tries && !bagged(); k++) {
    go('g', ...from, .7);
    if (foe(n).down === 'tied' && foe(n).found) continue;
    together('capturing ' + id, ([1, 0] as const).map(low => () => steps(
      [() => { hero('g').low = low; if (foeById(id)!.down !== 'tied') give(hero('g'), { k: 'tie', foe: id }) }, () => foeById(id)!.down === 'tied'],
      [() => give(hero('g'), { k: 'grab', foe: id }), () => hero('g').carry === id], [move('g', x, y), at('g', x, y, .5)],
      [() => { dropBody(hero('g')); hero('g').low = 1 }, seconds(3)])()), 25, 500);
  }
}
/** Stays hidden until the guards have looked for those who are missing, and gone back to their rounds. */
export const lieLow = () => until('the guards to calm down', () => !alerted() && sim.G.foes.every(f => f.down ? f.missed || f.found : f.st === 'patrol'), 300);
const gather = (k: string) => { hero(k).low = 0; give(hero(k), { k: 'move', x: 23.5 + (k > 'j' ? 1 : -1), y: 21.5 + (k === 'n' || k === 's' ? 1 : -1), run: true }) };
/** The bell from the marsh, the relief door together, the commander, and the magazine at the end. */
export function santaTeresa(): void {
  const sentry = foe(7), chief = foe(8);
  go('n', 23.5, 2, 1.5, 300);
  insist('the bell', 'n', () => ({ k: 'arrow', obj: 'bell' }), () => done('bell'), 200);
  for (const [x, y] of [[13, 36], [18.5, 34.5], [20.4, 31.2]] as const) go('g', x, y, 1, 300);
  go('s', 8.6, 21, 1.4, 300);
  for (let k = 0; k < 20 && !done('door'); k++) together('the relief door', steps(
    [() => give(hero('s'), { k: 'talk', foe: sentry.id }), () => foe(7).talk === 's'],
    [() => { hero('g').low = 0; give(hero('g'), { k: 'use', obj: 'door' }) }, () => done('door')],
    [() => give(hero('g'), { k: 'move', x: 28.3, y: 27.6 }), at('g', 28.3, 27.6)],
    [() => { hero('g').low = 1; give(hero('s'), { k: 'move', x: 8.6, y: 21 }) }, at('s', 8.6, 21)]), 45);
  const taken = () => foe(8), order = (o: Order) => () => give(hero('g'), o);
  for (let k = 0; k < 20 && !done('chief'); k++) if (foe(8).down === 'tied') bring(foe(8), 19, 28.2, 'chief'); else together('the commander', steps(
    [order({ k: 'bolas', foe: chief.id }), () => taken().down === 'bolas'], [order({ k: 'tie', foe: chief.id }), () => taken().down === 'tied'],
    [order({ k: 'grab', foe: chief.id }), () => hero('g').carry === chief.id], [order({ k: 'move', x: 19, y: 28.2 }), at('g', 19, 28.2)],
    [() => dropBody(hero('g')), () => done('chief')], [order({ k: 'move', x: 21.6, y: 27.8 }), at('g', 21.6, 27.8)]), 45);
  for (const [k, x, y] of [['j', 28.3, 27.6], ['z', 21.4, 27.2]] as const) {
    for (const p of [[5, 34.4], [13, 36], [18.5, 34.5], [20.4, 31.2]] as const) go(k, p[0], p[1], 1, 300);
    together('in through the relief door', steps([() => { hero(k).low = 0; give(hero(k), { k: 'move', x, y }) }, at(k, x, y)], [() => { hero(k).low = 1 }, () => true]), 20);
  }
  go('g', 20.4, 31.2, .8); for (const [x, y] of [[5, 34.4], [13, 36], [18.5, 34.5]] as const) go('n', x, y, 1, 300);
  // the singer walks out to the parade ground when nobody looks, and is gone before they get bored; Joaquín keeps off the dirt, where he would leave a trail
  for (let k = 0; k < 20 && !done('arms'); k++) {
    go('z', 21.4, 27.2); go('z', 22, 24.4, .5); go('j', 29, 19.4, .6, 300); until('rested', () => !(hero('z').rest! > 0) && !alerted(), 120);
    together('the song', ([0, 1] as const).flatMap(low => ([[28.4, 27.6, 23.4, 14.4], [21.4, 27.2, 23.4, 14.4], [21.4, 27.2, 29, 19.4]] as const).map(([p, q, v, w]) => () => steps(
      [() => give(hero('z'), { k: 'song' }), () => ['f6', 'f12'].every(id => foeById(id)!.tune)],
      [() => { move('j', 27.6, 17.4)(); hero('j').low = low }, at('j', 27.6, 17.4)], [() => give(hero('j'), { k: 'move', x: 22.5, y: 17 }), at('j', 22.5, 17)], [() => give(hero('j'), { k: 'use', obj: 'arms' }), () => done('arms')],
      [() => { move('j', v, w)(); move('z', p, q)() }, at('j', v, w, .6)],
      [() => { hero('j').low = 1 }, at('z', p, q)], [() => { hero('z').low = 1 }, seconds(14)])())), 75, 300, true);
  }
  go('j', 28.3, 27.6, 1);
  dash('powder', 'j', { k: 'keg', x: 30.6, y: 25.6 }, () => sim.G.kegs.length > 0, { x: 28.3, y: 27.6 }, 300, 5.5);
  until('the magazine', () => done('magazine'), 20);
  ['g', 'n', 's', 'j', 'z'].forEach(gather); until('everyone at the flagpole', () => !!sim.G.over, 40);
}
export const PLAYS: Record<number, () => void> = { 3: agraciada, 4: haedo, 5: santaTeresa };
