/**
 * Just enough of a page to load the interface in Node: elements that remember what is written to
 * them, a canvas that accepts any call, localStorage, and events that tests fire by hand.
 * Import it before anything from src/ui, src/render or src/loop.
 */
const nothing: any = new Proxy(function () {}, { get: (_t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'data' ? new Uint8ClampedArray(4) : nothing, set: () => true, apply: () => nothing });

function target() {
  const listeners = new Map<string, ((e: any) => void)[]>();
  return {
    addEventListener(type: string, f: (e: any) => void) { listeners.set(type, [...listeners.get(type) ?? [], f]) },
    fire(type: string, event: object = {}) { for (const f of listeners.get(type) ?? []) f({ type, target: null, preventDefault() {}, ...event }) },
  };
}
const element = (id = '') => Object.assign(target(), {
  id, hidden: ['hud', 'dlg', 'tip', 'cont'].includes(id), className: '', innerHTML: '', textContent: '', style: {}, dataset: {}, width: 300, height: 150,
  clientWidth: 800, clientHeight: 600, offsetWidth: 100, offsetHeight: 50, getContext: () => nothing, setAttribute() {}, querySelectorAll: () => [], querySelector: () => null, focus() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 50 }),
});

const elements = new Map<string, ReturnType<typeof element>>(), page = target(), doc = target();
export const byId = (id: string) => elements.get(id) ?? elements.set(id, element(id)).get(id)!;
export const saved = new Map<string, string>();
/** What the page stored under the game's own prefix. */
export const stored = (key: string) => JSON.parse(saved.get(`or1811-${key}`) ?? 'null');
export const fire = page.fire;
export function setHidden(hidden: boolean) { (document as any).hidden = hidden; doc.fire('visibilitychange') }

const globals = {
  ...page, innerWidth: 800, innerHeight: 600, devicePixelRatio: 2, location: { hash: '' },
  document: { ...doc, hidden: false, documentElement: element(), getElementById: byId, createElement: () => element(), querySelectorAll: () => [] },
  localStorage: { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => { saved.set(k, v) } },
  matchMedia: () => ({ matches: false }), requestAnimationFrame: () => 0, getComputedStyle: () => ({}), ResizeObserver: class { observe() {} },
};
for (const [k, value] of Object.entries(globals)) Object.defineProperty(globalThis, k, { value, configurable: true, writable: true });
