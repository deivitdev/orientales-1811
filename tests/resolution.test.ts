/** The governor is driven by models of a device: how long a frame takes at each resolution and quality. */
import { describe, expect, it } from 'vitest';
import { createResolutionGovernor, type Levels } from '../src/loop/resolution';

type Device = (l: Levels, t: number) => number;
const FULL = { res: 1, quality: 2 }, SEEDS = 60, HALF_HOUR = 1800;
const isFull = (l: Levels) => l.res === 1 && l.quality === 2;

/** Repeatable noise in 0..1. */
function noise(seed: number) { let s = seed * 7919 + 1; for (let i = 0; i < 9; i++) s = s * 48271 % 2147483647; return () => (s = s * 48271 % 2147483647) / 2147483647 }
/** The page can only draw on a screen refresh. */
const vsync = (work: number, hz = 60) => Math.ceil(work * hz - 1e-6) / hz;

function run(device: Device, seconds: number, dpr = 2, g = createResolutionGovernor()) {
  const changes: (Levels & { t: number })[] = [];
  let t = 0;
  while (t < seconds) { const dt = Math.min(.1, device(g, t)); t += dt; const c = g.step(dt, dpr); if (c) changes.push({ ...c, t }) }
  const at = (s: number): Levels => changes.filter(c => c.t <= s).at(-1) ?? FULL;
  return {
    changes, at, res: g.res, quality: g.quality,
    /** Part of the time between two moments at levels that pass `test`. */
    share(test: (l: Levels) => boolean, from = 0, to = seconds) {
      const marks = [{ ...at(from), t: from }, ...changes.filter(c => c.t > from && c.t < to), { ...FULL, t: to }];
      return marks.slice(0, -1).reduce((sum, m, i) => sum + (test(m) ? marks[i + 1]!.t - m.t : 0), 0) / (to - from);
    },
  };
}
const seeds = (f: (random: () => number) => number) => Array.from({ length: SEEDS }, (_, i) => f(noise(i + 1)));
/** The worst result over many seeds. */
const worst = (f: (random: () => number) => number) => Math.min(...seeds(f));

describe('a device that copes', () => {
  it.each([[120], [90], [60], [50]])('is left alone at %i Hz', hz => { expect(run(() => 1 / hz, 300).changes).toEqual([]) });
  it('is not judged by a slow start', () => { expect(run((_, t) => t < 1.5 ? .08 : 1 / 60, 60).changes).toEqual([]) });
  it('is not judged by a single hiccup', () => { expect(run((_, t) => t > 20 && t < 20.3 ? .1 : 1 / 60, 60).changes).toEqual([]) });
});

describe('slow frames that no level improves stay at full', () => {
  const missed = (part: number) => (random: () => number): Device => () => random() < part ? 1 / 30 : 1 / 60;
  const around = (ms: number, spread: number) => (random: () => number): Device => () => (ms + (random() * 2 - 1) * spread) / 1000;
  const models: [string, (random: () => number) => Device][] = [
    ['20% missed refreshes', missed(.2)], ['30% missed refreshes', missed(.3)], ['40% missed refreshes', missed(.4)], ['50% missed refreshes', missed(.5)],
    ['28 ms ±10', around(28, 10)], ['31 ms ±10', around(31, 10)], ['a cap of 30 fps', () => () => 1 / 30], ['a cap of 20 fps', () => () => 1 / 20],
  ];
  it.each(models)('%s', (_, model) => {
    expect(worst(random => run(model(random), HALF_HOUR).share(isFull, 120))).toBeGreaterThanOrEqual(.9);
  });
  it.each(models)('%s, after a heavy spike of 30 s', (_, model) => {
    expect(worst(random => { const usual = model(random); return run((l, t) => usual(l, t) * (t > 200 && t < 230 ? 2.5 : 1), 230 + 120 + HALF_HOUR).share(isFull, 350) })).toBeGreaterThanOrEqual(.9);
  });
  it('nor do slow moments of up to 5 s that come and go: on average at full most of the time', () => {
    const shares = seeds(random => {
      let slow = false, left = 0;
      return run(() => { if ((left -= 1) < 0) { slow = random() < .5; left = random() * 200 } return slow ? .04 : 1 / 60 }, HALF_HOUR).share(isFull, 120);
    });
    expect(shares.reduce((a, b) => a + b) / SEEDS).toBeGreaterThanOrEqual(.88);
  });
  it('and a cap is only probed now and then, for a moment', () => {
    const r = run(() => 1 / 30, HALF_HOUR), low = r.changes.filter(c => c.t > 120 && !isFull(c));
    expect(low.length).toBeLessThanOrEqual(5);
    for (const c of low) expect(r.changes.find(d => d.t > c.t)!.t - c.t).toBeLessThan(4);
  });
});

describe('a device limited by the number of pixels settles lower, and stays there', () => {
  const pixels = (cpu: number, gpu: number): Device => l => cpu + gpu * l.res ** 2;
  const models: [string, Device][] = [['12 + 20 ms', pixels(.012, .020)], ['5 + 35 ms', pixels(.005, .035)], ['20 + 50 ms', pixels(.020, .050)], ['24 + 10 ms', pixels(.024, .010)], ['33 ms at 60 Hz', l => vsync(.030 * l.res ** 2)]];
  /** Clearly faster than full resolution. */
  const pays = (device: Device) => (l: Levels) => device({ ...l, quality: 2 }, 0) < device(FULL, 0) * .9;
  it.each(models)('%s', (_, device) => {
    const r = run(device, HALF_HOUR);
    expect(r.share(pays(device), 60)).toBeGreaterThanOrEqual(.9);
    expect(r.share(l => l.quality === 2, 60)).toBeGreaterThanOrEqual(.9);
  });
  it.each(models)('%s, with noise', (_, device) => {
    expect(worst(random => run((l, t) => device(l, t) * (.7 + .6 * random()), HALF_HOUR).share(pays(device), 60))).toBeGreaterThanOrEqual(.9);
  });
  it('full is checked right after going down, and later only for a moment', () => {
    const { changes } = run(pixels(.005, .035), HALF_HOUR), looks = changes.filter(isFull);
    expect(isFull(changes[1]!)).toBe(true); expect(changes[1]!.t - changes[0]!.t).toBeLessThan(4);
    for (const c of looks.slice(0, -1)) expect(changes.find(d => d.t > c.t)!.t - c.t).toBeLessThan(2);
  });
  it.each([3.5, 5, 7, 8.5, 10, 12, 14, 20, 40])('although a spike ended at %s s', end => {
    const device = pixels(.012, .020);
    expect(run((l, t) => device(l, t) * (t > 3 && t < end ? 1.8 : 1), HALF_HOUR).share(pays(device), 120)).toBeGreaterThanOrEqual(.9);
  });
});

describe('a load that changes', () => {
  /** Slow at full resolution only between the two moments. */
  const between = (from: number, to: number, random: () => number): Device => (l, t) => Math.max(1 / 60, (t > from && t < to ? .034 : .012) * l.res ** 2) * (.9 + .2 * random());
  it('and gets lighter: back at full within two minutes', () => {
    for (const to of [60, 300, 900, 1500]) expect(worst(random => run(between(0, to, random), to + 200).share(isFull, to + 120))).toBe(1);
  });
  it('and gets heavier: lower within two minutes, even late in the game', () => {
    for (const from of [60, 900, 1500]) expect(worst(random => run(between(from, 1e9, random), from + 420).share(l => l.res < 1, from + 60))).toBeGreaterThanOrEqual(.9);
  });
  it('and gets heavier after a capped rate had been given up on', () => {
    for (const at of [500, 700, 900, 1100]) expect(run((l, t) => t < at ? 1 / 30 : vsync(.075 * l.res ** 2, 30), at + 300).share(l => l.res < 1, at + 60)).toBeGreaterThanOrEqual(.9);
  });
});

describe('order and limits', () => {
  const heavy: Device = l => .11 * (l.res ** 2 * .7 + .1 * l.quality + .05);
  it('takes effects away only after the resolution has gone to its floor', () => {
    const { changes } = run(heavy, 60), first = changes.findIndex(c => c.quality < 2);
    expect(first).toBeGreaterThan(0);
    expect(changes[first]!.res).toBeCloseTo(.512);
  });
  it('gives the resolution back before the effects', () => {
    const r = run((l, t) => t < 60 ? heavy(l, t) : 1 / 60, 240), up = r.changes.filter(c => c.t > 60);
    expect(r.at(60).quality).toBeLessThan(2); expect(r.at(60).res).toBeLessThan(.6);
    expect(r).toMatchObject(FULL);
    for (const c of up) if (c.quality > r.at(60).quality) expect(c.res).toBe(1);
  });
  it('keeps the effects when taking them away does not help, or when it is only a little slow', () => {
    expect(run(l => .015 + .1 * l.res ** 2, HALF_HOUR).share(l => l.quality === 2 && l.res < 1, 60)).toBeGreaterThanOrEqual(.9);
    for (const dpr of [1, 2]) for (const c of run(l => .022 + .004 * l.quality, 300, dpr).changes) expect(c.quality).toBe(2);
  });
  it('never goes below the floors', () => {
    for (const c of run(l => .5 * (l.res + .2 * l.quality), 300).changes) { expect(c.res).toBeGreaterThan(.55 * .8); expect(c.quality).toBeGreaterThanOrEqual(0) }
    for (const c of run(l => .05 * l.res, 60, 1).changes) expect(c.res).toBe(1); // one pixel per point on an ordinary screen
  });
  it('a device limited by its processor keeps its resolution, and loses effects only if that helps', () => {
    expect(run(l => .030 + .005 * l.quality, HALF_HOUR).share(l => l.res === 1 && l.quality < 2, 60)).toBeGreaterThanOrEqual(.9);
    expect(run(() => .040, HALF_HOUR).share(isFull, 60)).toBeGreaterThanOrEqual(.9);
  });
});

describe('another mission', () => {
  const lowest = (g: ReturnType<typeof createResolutionGovernor>, seconds: number) => { let low = 1; run(l => { low = Math.min(low, l.res); return 1 / 30 }, seconds, 2, g); return low };
  it('forgets that nothing helped, and tries again', () => {
    const g = createResolutionGovernor(); lowest(g, 200);
    expect(lowest(g, 10)).toBe(1);
    g.restart(); expect(lowest(g, 10)).toBeLessThan(1);
  });
  it('keeps the levels, but undoes an unfinished experiment', () => {
    const kept = createResolutionGovernor(); run(l => .005 + .035 * l.res ** 2, 60, 2, kept); // between two attempts
    const { res } = kept; expect(res).toBeLessThan(1); kept.restart(); expect(kept.res).toBe(res);
    const g = createResolutionGovernor(); let t = 0; while (isFull(g)) { g.step(1 / 30, 2); t += 1 / 30; expect(t).toBeLessThan(20) }
    g.restart(); expect(g).toMatchObject(FULL);
  });
});

it('a single long frame, as after a hidden tab, never lowers anything', () => {
  for (let at = 2; at < 12; at += .1) { let done = false; expect(run((_, t) => t > at && !done ? (done = true, .1) : 1 / 45, 30).changes).toEqual([]) }
});
