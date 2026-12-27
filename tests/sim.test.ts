/** Rules of the simulation, on a small empty map so that every distance is easy to follow. */
import { beforeEach, describe, expect, it } from 'vitest';
import { newGame, update } from '../src/sim/game';
import { useItem } from '../src/sim/inventory';
import { order } from '../src/sim/orders';
import { can, findPath, los } from '../src/sim/path';
import { mend } from '../src/sim/save';
import { mkFoe } from '../src/sim/spawn';
import { sim } from '../src/sim/state';
import type { Foe, Point } from '../src/sim/types';
import { FOV, rangeOf, sees } from '../src/sim/vision';

/** Replaces the map: one string per row. */
function terrain(rows: string[]) { sim.M.w = rows[0]!.length; sim.M.h = rows.length; sim.M.t = [...rows.join('')] }
const field = (w = 24, h = 12, c = '.') => Array.from({ length: h }, () => c.repeat(w));
const put = (rows: string[], x: number, y: number, c: string) => { rows[y] = rows[y]!.slice(0, x) + c + rows[y]!.slice(x + 1); return rows };

beforeEach(() => { sim.dif = 1; newGame(0); terrain(field()) });

describe('line of sight', () => {
  it.each(['T', '#', 'B'])('is blocked by %s, in both directions', c => {
    terrain(put(field(), 6, 5, c));
    expect(los(3.5, 5.5, 9.5, 5.5)).toBe(false);
    expect(los(9.5, 5.5, 3.5, 5.5)).toBe(false);
    expect(los(3.5, 7.5, 9.5, 7.5)).toBe(true);
  });
  it.each(['f', 'o', 't', '~', '=', ','])('passes over %s', c => {
    terrain(put(field(), 6, 5, c));
    expect(los(3.5, 5.5, 9.5, 5.5)).toBe(true);
  });
  it('does not count the tile that is being looked at', () => {
    terrain(put(field(), 9, 5, 'T'));
    expect(los(3.5, 5.5, 9.05, 5.5)).toBe(true);
  });
});

describe('what a guard sees', () => {
  let guard: Foe, R: number;
  const ahead = (d: number, off = 0): Point => [guard.x + Math.cos(guard.ang + off) * d, guard.y + Math.sin(guard.ang + off) * d];
  beforeEach(() => { guard = mkFoe('w', 's', [[4.5, 6.5, 0, 0]]); R = rangeOf(guard) });

  it('tells near from far, and nothing beyond the range', () => {
    expect(sees(guard, ...ahead(R * .5 - .05))).toBe(2);
    expect(sees(guard, ...ahead(R * .5 + .05))).toBe(1);
    expect(sees(guard, ...ahead(R + .05))).toBe(0);
  });
  it('is a cone: only what lies ahead', () => {
    for (const side of [-1, 1]) {
      expect(sees(guard, ...ahead(2, side * (FOV - .02)))).toBe(2);
      expect(sees(guard, ...ahead(2, side * (FOV + .02)))).toBe(0);
    }
    expect(sees(guard, ...ahead(1, Math.PI))).toBe(0);
  });
  it('looks across the ±π seam of angles', () => {
    guard.x = 15.5; guard.ang = Math.PI - .1;
    expect(sees(guard, ...ahead(2, .4))).toBe(2);
  });
  it('misses who crawls in the far half, and in tall grass unless almost touching', () => {
    expect(sees(guard, ...ahead(R * .5 + .05), true)).toBe(0);
    expect(sees(guard, ...ahead(2), true)).toBe(2);
    expect(sees(guard, ...ahead(2), true, true)).toBe(0);
    expect(sees(guard, ...ahead(1), true, true)).toBe(2);
    expect(sees(guard, ...ahead(2), false, true)).toBe(2);
  });
  it('looks more carefully into the grass while searching', () => {
    expect(sees(guard, ...ahead(1.4), true, true)).toBe(0);
    guard.st = 'srch';
    expect(sees(guard, ...ahead(1.4), true, true)).toBe(2);
  });
  it('does not see through walls', () => {
    terrain(put(field(), 6, 6, '#'));
    expect(sees(guard, 7.5, 6.5)).toBe(0);
  });
  it('sees farther during an alarm', () => {
    sim.G.alarm = 10;
    expect(rangeOf(guard)).toBeCloseTo(R + 1);
  });
});

describe('pathfinding', () => {
  /** Walks a path in small steps and returns every tile it touches. */
  const tiles = (from: Point, path: Point[]) => [from, ...path].flatMap((a, i, all) => {
    const b = all[i + 1]; if (!b) return [];
    return Array.from({ length: 101 }, (_, k): [number, number] => [Math.floor(a[0] + (b[0] - a[0]) * k / 100), Math.floor(a[1] + (b[1] - a[1]) * k / 100)]);
  });
  /** A wall across the field with one gap in the last row. */
  const walled = () => { const rows = field(); for (let y = 0; y < 11; y++) put(rows, 8, y, '#'); return rows };

  it('goes straight when nothing is in the way', () => {
    expect(findPath(2.5, 2.5, 12.6, 7.4)).toEqual([[12.6, 7.4]]);
  });
  it('goes around a wall through the gap and never enters a blocked tile', () => {
    terrain(walled());
    const path = findPath(2.5, 2.5, 14.5, 2.5), over = tiles([2.5, 2.5], path);
    expect(path.at(-1)).toEqual([14.5, 2.5]);
    expect(over.every(([i, j]) => can(i, j))).toBe(true);
    expect(over.some(([i, j]) => i === 8 && j === 11)).toBe(true);
  });
  it('gets as close as it can to a place it cannot reach', () => {
    const rows = walled(); put(rows, 8, 11, '#'); terrain(rows);
    const end = findPath(2.5, 2.5, 14.5, 2.5).at(-1)!;
    expect(end).toEqual([7.5, 2.5]);
  });
  it('crosses deep water only for swimmers', () => {
    terrain(field().map(r => r.slice(0, 8) + '~~' + r.slice(10)));
    expect(findPath(2.5, 5.5, 14.5, 5.5).at(-1)![0]).toBeLessThan(8);
    expect(findPath(2.5, 5.5, 14.5, 5.5, true).at(-1)).toEqual([14.5, 5.5]);
  });
  it('does not cut between two diagonal obstacles', () => {
    const rows = field(4, 4); put(rows, 1, 2, '#'); put(rows, 2, 1, '#'); put(rows, 0, 2, '#'); put(rows, 2, 0, '#'); terrain(rows);
    expect(findPath(1.5, 1.5, 2.5, 2.5).every(([x, y]) => x < 2 && y < 2)).toBe(true);
  });
  it('stays put when it is already there', () => {
    expect(findPath(3.5, 3.5, 3.5, 3.5)).toEqual([[3.5, 3.5]]);
  });
});

describe('healing', () => {
  it('with charque gives one point, and none is wasted at full health', () => {
    const u = sim.G.units[0]!, full = u.hp;
    u.inv = { charque: 3 };
    u.hp = full - 1; useItem(u, 'charque');
    expect([u.hp, u.inv.charque]).toEqual([full, 2]);
    useItem(u, 'charque');
    expect([u.hp, u.inv.charque]).toEqual([full, 2]);
  });
  it.each([[1, 3], [3, 4]])('with herbs takes %i to %i, up to the health of the difficulty', (before, after) => {
    newGame(2); terrain(field(48, 48)); sim.G.foes = []; sim.G.dogs = [];
    const healer = sim.G.units.find(u => u.ammo.heal)!, patient = sim.G.units.find(u => u !== healer && !u.npc)!, herbs = healer.ammo.heal!;
    [healer.x, healer.y, patient.x, patient.y] = [5, 5, 5.8, 5];
    patient.hp = before;
    order(healer, { k: 'heal', unit: patient.id });
    for (let i = 0; i < 300; i++) update(1 / 30);
    expect([patient.hp, healer.ammo.heal]).toEqual([after, herbs - 1]);
  });
});

describe('saves from older versions', () => {
  /** What a save looked like before items, dogs, footprints, commanders and difficulty existed. */
  function old() {
    const g = JSON.parse(JSON.stringify(sim.G));
    for (const k of ['loot', 'routes', 'haz', 'bld', 'bossTied', 'dif', 'prints', 'pn', 'dogs']) delete g[k];
    for (const u of g.units) for (const k of ['inv', 'fast', 'disg']) delete u[k];
    for (const f of g.foes) for (const k of ['loot', 'wary', 'dtm', 'deep', 'at']) delete f[k];
    g.npcs = [{ id: 'x' }]; g.foes[0].named = 'somebody who was removed';
    return g;
  }
  it('are completed and can be played on', () => {
    const g = old(); mend(g);
    expect(g).toMatchObject({ loot: [], dogs: [], prints: [], haz: [], bld: [], dif: 1, routes: 0, bossTied: 0, pn: 0 });
    expect(g).not.toHaveProperty('npcs');
    expect(g.foes[0]).not.toHaveProperty('named');
    expect(g.units[0]).toMatchObject({ inv: {}, fast: 0, disg: 0 });
    expect(g.foes[1]).toMatchObject({ loot: [], wary: 0, dtm: 0, deep: 3, at: 0 });
    newGame(0); sim.G = g;
    for (let i = 0; i < 300; i++) update(1 / 30);
    expect(sim.G.t).toBeCloseTo(10);
    expect(sim.G.units.every(u => Number.isFinite(u.x + u.y + u.hp))).toBe(true);
  });
  it('keep what they have: a current save does not change', () => {
    const now = JSON.parse(JSON.stringify(sim.G)), g = structuredClone(now);
    mend(g);
    expect(g).toEqual(now);
  });
  it('may be missing altogether', () => { expect(() => mend(undefined)).not.toThrow() });
});
