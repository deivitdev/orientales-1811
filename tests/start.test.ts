/** The entry that connects the updates to the real page, with a fake page and service worker container. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { byId, fire, setHidden } from './support/page';

const worker = () => Object.assign(new EventTarget(), { state: 'installed', postMessage: vi.fn() });
let registration: EventTarget & { installing: null; waiting: ReturnType<typeof worker> | null; update: ReturnType<typeof vi.fn> }, register: ReturnType<typeof vi.fn>;

/** Runs the entry as a new visit does. */
async function open(readyState = 'complete') {
  (document as any).readyState = readyState;
  vi.resetModules(); await import('../src/pwa/start');
  await vi.advanceTimersByTimeAsync(0);
}
beforeEach(() => {
  vi.useFakeTimers(); vi.stubEnv('BASE_URL', '/base/');
  byId('hud').hidden = byId('dlg').hidden = true;
  registration = Object.assign(new EventTarget(), { installing: null, waiting: null, update: vi.fn(async () => {}) });
  register = vi.fn(async () => registration);
  vi.stubGlobal('navigator', { onLine: true, serviceWorker: Object.assign(new EventTarget(), { controller: {}, register }) });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.unstubAllEnvs() });

it('registers at once when the page has already loaded', async () => {
  await open();
  expect(register).toHaveBeenCalledExactlyOnceWith('/base/sw.js', { scope: '/base/' });
});
it('waits for a page that is still loading', async () => {
  await open('interactive'); expect(register).not.toHaveBeenCalled();
  fire('load'); expect(register).toHaveBeenCalledOnce();
});
it.each(['hud', 'dlg'])('a new version waits while #%s is on screen, and is taken within a second after it', async id => {
  const w = registration.waiting = worker(); byId(id).hidden = false;
  await open(); await vi.advanceTimersByTimeAsync(5000); expect(w.postMessage).not.toHaveBeenCalled();
  byId(id).hidden = true; await vi.advanceTimersByTimeAsync(1000); expect(w.postMessage).toHaveBeenCalledOnce();
});
it('looks for a new version when the page is shown again, not when it is hidden', async () => {
  await open(); vi.setSystemTime(Date.now() + 3_600_000); registration.update.mockClear();
  setHidden(true); expect(registration.update).not.toHaveBeenCalled();
  setHidden(false); expect(registration.update).toHaveBeenCalledOnce();
});
