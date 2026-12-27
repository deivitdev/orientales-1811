/**
 * Keeps the frame rate up by drawing at a lower resolution and, after that, with fewer effects.
 *
 * Only the time between frames is known, and it can be long for reasons that no level changes: slow
 * scripts, a capped rate, missed refreshes. So a lower level has to keep earning its place:
 * - Down: when frames stay slow, try the lowest resolution. If it is not clearly faster, go back and
 *   try the same with the effects. If nothing helps, wait longer and longer before trying again.
 * - Up: right after going down, and from time to time later, try full. Unless that is clearly slower,
 *   stay there. If it is, climb one step at a time while that costs little and still beats full.
 */
export interface Levels {
  /** Drawing resolution, 1 = full. */
  readonly res: number;
  /** Effects: 2 all, 1 no fog or cloud shadows, 0 the minimum. */
  readonly quality: number;
}
export interface ResolutionGovernor extends Levels {
  /** Reports one frame of the running game. Returns the new levels when they change, or null. */
  step(dt: number, devicePixelRatio: number): Levels | null;
  /** Call it for another mission, whose load is different: keeps the levels, forgets what did not help. */
  restart(): void;
}

type Kind = 'res' | 'quality';

/** Mean frame time, in seconds: fine at any level, slow enough to lower the resolution, and to lower the effects. */
const FINE = .025, SLOW = .027, SLOW_EFFECTS = .034;
const RES_STEP = .8, RES_FLOOR = .55, SHARP_FLOOR = 1.05;
const FULL: Levels = { res: 1, quality: 2 };
/** "Clearly faster": at most this part of the other frame time. A step up needs more, or the next look at full would undo it. */
const CLEARLY = .9, SAFELY = .82;
/** So much slower that a short measurement of full is enough, and that the load must have risen. */
const FAR_SLOWER = 1.4, RISEN = 1.6;
/** Seconds: first look, settling after a change, length of a measurement, and of a short one. */
const WARM_UP = 2, SETTLE = .5, MEASURE = 3, MEASURE_SHORT = 1;
/** Measurements at one level: needed before going down, and remembered in its average, which can then be trusted. */
const ENOUGH = 2, REMEMBERED = 12;
/** Seconds between attempts to go down or up: first and longest. Each failure doubles them. */
const DOWN_WAIT = 30, DOWN_WAIT_MAX = 600, UP_WAIT = 20, UP_WAIT_MAX = 90;

export function createResolutionGovernor(): ResolutionGovernor {
  let levels = FULL;
  let now = 0, settle = WARM_UP, span = 0, frames = 0;
  /** The change being tried, and the levels to go back to. */
  let trial: { kind: 'down' | 'full' | 'step'; from: Levels } | null = null;
  /** Average frame time at the levels in use, without the trial, and the number of measurements in it. */
  let average = 0, count = 0;
  /** Frame time last seen at full, and the best trusted average at the levels in use. */
  let atFull = Infinity, usual = Infinity;
  let downAt = 0, downWait = DOWN_WAIT, upAt = 0, upWait = UP_WAIT;

  const isFull = () => levels.res === FULL.res && levels.quality === FULL.quality;

  function lower(kind: Kind, dpr: number): Levels {
    if (kind === 'quality') return { ...levels, quality: 0 };
    let { res } = levels;
    while (res > RES_FLOOR && Math.min(2, dpr) * res > SHARP_FLOOR) res *= RES_STEP;
    return { ...levels, res };
  }
  function higher(): Levels {
    if (levels.res === 1) return { ...levels, quality: levels.quality + 1 };
    const res = levels.res / RES_STEP;
    return { ...levels, res: res > .99 ? 1 : res }; // rounding: .8³ / .8³ must end at exactly 1
  }
  const attempt = (kind: 'down' | 'full' | 'step', to: Levels) => { trial = { kind, from: levels }; levels = to };
  const accept = (mean: number) => { average = mean; count = 1; usual = Infinity };

  /** Tries the resolution or, when that is used up, the effects. */
  function goDown(dpr: number): boolean {
    let to = lower('res', dpr);
    if (to.res === levels.res) to = lower('quality', dpr);
    if (to.res === levels.res && (to.quality === levels.quality || average <= SLOW_EFFECTS)) return false;
    attempt('down', to);
    return true;
  }
  /** Tries one step up. The last one, to full, is left for the next look at full. */
  function goUp() {
    const to = higher();
    if (to.res < FULL.res || to.quality < FULL.quality) return attempt('step', to);
    settled();
  }
  function settled() { upAt = now + upWait; upWait = Math.min(upWait * 2, UP_WAIT_MAX) }

  function judge(mean: number, dpr: number) {
    const { kind, from } = trial!, resolution = levels.res !== from.res;
    const costsLittle = mean <= Math.max(FINE, average / CLEARLY);
    trial = null;
    if (kind === 'down') {
      const helped = mean < average * CLEARLY;
      if (helped) accept(mean); else levels = from;
      if (resolution && average > SLOW_EFFECTS && levels.quality > 0) return attempt('down', lower('quality', dpr));
      if (!isFull()) attempt('full', FULL);
    } else if (kind === 'full') {
      atFull = mean;
      if (costsLittle) return accept(mean);
      levels = from;
      goUp();
    } else if (costsLittle && mean < atFull * SAFELY) {
      accept(mean);
      goUp();
    } else {
      levels = from;
      settled();
    }
  }

  /** Is it time to try other levels? */
  function look(mean: number, dpr: number) {
    average += (mean - average) / Math.min(++count, REMEMBERED);
    if (count >= REMEMBERED) usual = Math.min(usual, average);
    const risen = average > usual * RISEN;
    if (average > SLOW && count >= ENOUGH && (risen || now >= downAt) && goDown(dpr)) {
      if (risen) downWait = DOWN_WAIT;
      downAt = now + downWait; downWait = Math.min(downWait * 2, DOWN_WAIT_MAX);
      upWait = UP_WAIT;
    } else if (!isFull() && now >= upAt) attempt('full', FULL);
  }

  return {
    get res() { return levels.res },
    get quality() { return levels.quality },
    step(dt, dpr) {
      now += dt;
      if (settle > 0) { settle -= dt; return null }
      span += dt; frames++;
      const mean = span / frames;
      const hopeless = trial?.kind === 'full' && span >= MEASURE_SHORT && mean > Math.max(FINE, average) * FAR_SLOWER;
      if (span < MEASURE && !hopeless) return null;
      const before = levels;
      if (trial) judge(mean, dpr); else look(mean, dpr);
      span = frames = 0;
      if (levels.res === before.res && levels.quality === before.quality) return null;
      settle = SETTLE;
      return { ...levels };
    },
    restart() {
      if (trial) levels = trial.from;
      trial = null; count = 0; usual = Infinity;
      downAt = upAt = now; downWait = DOWN_WAIT; upWait = UP_WAIT;
      settle = Math.max(settle, SETTLE); span = frames = 0;
    },
  };
}
