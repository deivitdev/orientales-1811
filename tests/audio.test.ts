/** Music after the page has been in the background, with a fake audio device. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

/** The fake page, new for each test so that no listener of an earlier game is left. */
let page: typeof import('./support/page');

const IPHONE = { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X)' };
const IPAD = { userAgent: 'Mozilla/5.0 (Macintosh)', platform: 'MacIntel', maxTouchPoints: 5 };
const MAC = { userAgent: 'Mozilla/5.0 (Macintosh)', platform: 'MacIntel', maxTouchPoints: 0 };

/** An audio node or parameter that accepts any call. */
const node: any = new Proxy(function () {}, { get: (_t, k) => k === Symbol.toPrimitive ? () => 0 : node, set: () => true, apply: () => node });
let made: FakeContext[], bornAs: string;
class FakeContext {
  state = bornAs; currentTime = 0; sampleRate = 100; destination = node;
  resume = vi.fn(async () => { if (this.state === 'suspended') this.state = 'running' });
  suspend = vi.fn(async () => { if (this.state === 'running') this.state = 'suspended' });
  close = vi.fn(async () => { this.state = 'closed' });
  createBuffer = (_c: number, length: number) => ({ getChannelData: () => new Float32Array(length) });
  constructor() {
    made.push(this);
    return new Proxy(this, { get: (t, k) => k in t ? (t as any)[k] : () => node, set: (t, k, v) => { (t as any)[k] = v; return true } });
  }
}
const tap = () => { for (const e of ['pointerdown', 'pointerup', 'touchend', 'click']) page.fire(e) };
const context = () => made.at(-1)!;

async function open(device: object) {
  vi.stubGlobal('navigator', device); vi.stubGlobal('window', { AudioContext: FakeContext });
  vi.resetModules(); page = await import('./support/page');
  const { initAudio } = await import('../src/audio/audio'), { sound } = await import('../src/audio/state');
  initAudio(); return sound;
}
async function background(state = 'suspended') {
  page.setHidden(true); context().state = state; await vi.advanceTimersByTimeAsync(1000); page.setHidden(false); await vi.advanceTimersByTimeAsync(0);
}
beforeEach(() => { made = []; bornAs = 'suspended'; vi.useFakeTimers() });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() });

it.each([['iPhone', IPHONE], ['iPad', IPAD]])('%s: the first tap after the background replaces the context, once', async (_n, device) => {
  await open(device); tap(); await vi.advanceTimersByTimeAsync(500); const first = context();
  for (const state of ['interrupted', 'suspended', 'running']) {
    const before = made.length, old = context(); await background(state); tap(); await vi.advanceTimersByTimeAsync(0);
    expect(made.length, state).toBe(before + 1); expect(old.close).toHaveBeenCalled(); expect(context().state).toBe('running');
    tap(); expect(made.length).toBe(before + 1);
  }
  expect(first.state).toBe('closed');
});
it('the song goes on where it was', async () => {
  const sound = await open(IPHONE); tap(); await vi.advanceTimersByTimeAsync(500);
  sound.band!.n = 40; const name = sound.band!.name; expect(name).toBe('title');
  await background('interrupted'); tap();
  expect(sound.band!.name).toBe(name); expect(sound.band!.n).toBe(40);
});
it('other devices keep their context and resume by themselves', async () => {
  await open(MAC); tap(); await vi.advanceTimersByTimeAsync(0); await background();
  expect(context().state).toBe('running'); tap(); expect(made).toHaveLength(1);
});
it('a call that interrupts without hiding the page is also recovered', async () => {
  await open(IPHONE); tap(); await vi.advanceTimersByTimeAsync(5000); context().state = 'interrupted'; tap(); await vi.advanceTimersByTimeAsync(0);
  expect(made).toHaveLength(2); expect(context().state).toBe('running');
});
it('during a long call, taps do not pile up contexts, and the music returns after it', async () => {
  await open(IPHONE); tap(); await vi.advanceTimersByTimeAsync(5000); context().state = bornAs = 'interrupted';
  for (let i = 0; i < 10; i++) { tap(); await vi.advanceTimersByTimeAsync(200) }
  expect(made).toHaveLength(2);
  bornAs = 'suspended'; await vi.advanceTimersByTimeAsync(3000); tap(); await vi.advanceTimersByTimeAsync(0);
  expect(made).toHaveLength(3); expect(context().state).toBe('running');
});
it('a new context starts with the chosen effects volume', async () => {
  const sound = await open(IPHONE); sound.vol.s = 0; const gains: { gain: { value: number } }[] = [];
  vi.stubGlobal('window', { AudioContext: class extends FakeContext { createGain = () => { const g = new Proxy({ gain: { value: 1 } } as any, { get: (t, k) => t[k] ?? node }); gains.push(g); return g } } });
  tap(); expect(sound.sfxOut).toBe(gains[1]); expect(gains[1].gain.value).toBe(0);
});
it('a context that refuses to pause or resume does not break the page', async () => {
  await open(IPHONE); tap(); const fail = vi.fn(async () => { throw new Error('InvalidStateError') });
  Object.assign(context(), { suspend: fail, resume: fail, close: fail }); await background('interrupted'); tap();
  expect(made).toHaveLength(2);
});
