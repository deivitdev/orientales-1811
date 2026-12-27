/** Registration and updates, with a fake service worker container. */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { followUpdates, LOOK_EVERY } from '../src/pwa/update';

type State = 'installing' | 'installed' | 'activated';
class Worker extends EventTarget {
  postMessage = vi.fn();
  constructor(public state: State) { super() }
  become(state: State) { this.state = state; this.dispatchEvent(new Event('statechange')) }
}
class Registration extends EventTarget {
  installing: Worker | null = null; waiting: Worker | null = null;
  update = vi.fn(async () => {});
  /** The browser finds a new sw.js, and has installed it later. */
  find() { const w = this.installing = new Worker('installing'); this.dispatchEvent(new Event('updatefound')); return w }
  finish(w: Worker) { this.installing = null; this.waiting = w; w.become('installed') }
}

let screen: 'title' | 'game', now: number, r: Registration, container: EventTarget & { controller: object | null; register: ReturnType<typeof vi.fn> };
const reload = vi.fn(), asked = (w: Worker) => w.postMessage.mock.calls.length;
const open = () => followUpdates({ container: container as any, url: '/base/sw.js', scope: '/base/', idle: () => screen === 'title', online: () => true, reload, now: () => now });
const takeOver = () => container.dispatchEvent(new Event('controllerchange'));
beforeEach(() => {
  screen = 'title'; now = 1e6; r = new Registration(); vi.clearAllMocks();
  container = Object.assign(new EventTarget(), { controller: {} as object | null, register: vi.fn(async () => r) });
});

it('registers the worker for the whole site', async () => {
  await open().register();
  expect(container.register).toHaveBeenCalledWith('/base/sw.js', { scope: '/base/' });
});

describe('a new version', () => {
  it('found later is activated on the title, and the page reloads once it has taken over', async () => {
    await open().register();
    const w = r.find(); expect(asked(w)).toBe(0);
    r.finish(w); expect(w.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    expect(reload).not.toHaveBeenCalled();
    takeOver(); expect(reload).toHaveBeenCalledOnce();
  });
  it('that was already waiting is not missed', async () => {
    const w = r.waiting = new Worker('installed'); await open().register();
    expect(asked(w)).toBe(1);
  });
  it('that was already being installed is not missed', async () => {
    const w = r.installing = new Worker('installing'); await open().register();
    r.finish(w); expect(asked(w)).toBe(1);
  });
  it('waits for the end of the mission', async () => {
    const u = open(); await u.register(); screen = 'game'; u.check();
    const w = r.find(); r.finish(w); u.check(); expect(asked(w)).toBe(0);
    screen = 'title'; u.check(); expect(asked(w)).toBe(1);
  });
  it('on the very first visit is just the installation: no reload', async () => {
    container.controller = null; await open().register();
    const w = r.find(); r.finish(w); takeOver();
    expect(asked(w)).toBe(0); expect(reload).not.toHaveBeenCalled();
  });
  it('reloads the page once and no more, even if that version does not start either', async () => {
    const u = open(); await u.register(); r.finish(r.find()); takeOver();
    r.waiting = null; const again = open(); await again.register(); // the page after the reload
    for (let i = 0; i < 100; i++) { u.check(); again.check() }
    expect(reload).toHaveBeenCalledOnce();
  });
});

describe('looking for a new version', () => {
  it('happens when the app is shown again, but not all the time', async () => {
    const u = open(); await u.register();
    u.visible(); expect(r.update).not.toHaveBeenCalled(); // opening the page has just looked
    now += LOOK_EVERY; u.visible(); u.visible(); expect(r.update).toHaveBeenCalledTimes(1);
    now += LOOK_EVERY; u.visible(); expect(r.update).toHaveBeenCalledTimes(2);
  });
  it('happens on the way back to the title, not while staying there', async () => {
    const u = open(); await u.register(); now += LOOK_EVERY;
    u.check(); u.check(); screen = 'game'; u.check(); expect(r.update).not.toHaveBeenCalled();
    screen = 'title'; u.check(); u.check(); expect(r.update).toHaveBeenCalledTimes(1);
  });
  it('fails quietly without a connection and tries again later', async () => {
    const u = open(); await u.register(); r.update.mockRejectedValue(new TypeError('offline')); // an unhandled rejection fails the run
    now += LOOK_EVERY; u.visible(); await new Promise(f => setTimeout(f));
    now += LOOK_EVERY; u.visible(); expect(r.update).toHaveBeenCalledTimes(2);
  });
  it('does nothing before the registration', () => { now += LOOK_EVERY; expect(() => open().visible()).not.toThrow() });
});

describe('the worker that retires offline play', () => {
  it('takes over without waiting, deletes only the caches of the game and removes itself', async () => {
    const on: Record<string, (e: any) => void> = {}, scope = 'https://x.github.io/orientales-1811/', done: Promise<unknown>[] = [];
    const names = new Set([`workbox-precache-v2-${scope}`, 'workbox-precache-v2-https://x.github.io/other/', 'mine']);
    const self = { addEventListener: (t: string, f: any) => { on[t] = f }, skipWaiting: vi.fn(), registration: { scope, unregister: vi.fn(async () => true) } };
    vm.runInNewContext(readFileSync(new URL('../src/pwa/retired-sw.js', import.meta.url), 'utf8'), { self, caches: { keys: async () => [...names], delete: async (n: string) => names.delete(n) } });
    on.install!({}); expect(self.skipWaiting).toHaveBeenCalled();
    on.activate!({ waitUntil: (p: Promise<unknown>) => done.push(p) }); await Promise.all(done);
    expect([...names]).toEqual(['workbox-precache-v2-https://x.github.io/other/', 'mine']);
    expect(self.registration.unregister).toHaveBeenCalledOnce();
    expect(on.fetch).toBeUndefined();
  });
});
