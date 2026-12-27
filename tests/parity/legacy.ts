/** Runs the original single-file game in Node, as it was before the split into modules. */
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
import { installDeterministicMath } from '../support/deterministic-math.ts';
import type { Engine } from './scenario.ts';

/** The last commit in which the whole game lived in index.html. */
export const LEGACY_COMMIT = '4179f18';

export function legacyScript(root: string): string {
  const html = execFileSync('git', ['show', `${LEGACY_COMMIT}:index.html`], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 24 });
  const from = html.indexOf('<script>'), to = html.lastIndexOf('</script>');
  if (from < 0 || to < 0) throw new Error('No script found in the original index.html');
  return html.slice(from + 8, to);
}

/** Any property is another stub, any call returns one: enough for code that only draws. */
function stub(own: Record<PropertyKey, unknown> = {}): any {
  const f = () => stub();
  return new Proxy(f, {
    get: (_t, k) => k in own ? own[k] : k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? undefined : k === 'then' ? undefined : (own[k] = stub()),
    set: (_t, k, v) => { own[k] = v; return true },
  });
}

/** `patch` may alter the source, to prove that the harness notices a changed simulation. */
export function legacyEngine(root: string, patch: (source: string) => string = s => s): Engine {
  const messages: string[] = [], elements = new Map<string, any>();
  const element = (id: string) => {
    if (!elements.has(id)) elements.set(id, id === 'msg' ? { className: '', set textContent(v: string) { messages.push(v) } } : stub({ hidden: true, offsetWidth: 0, offsetHeight: 0, clientWidth: 800, clientHeight: 600 }));
    return elements.get(id);
  };
  const context: any = vm.createContext({
    document: { getElementById: element, createElement: () => stub(), addEventListener() {}, documentElement: {}, hidden: false },
    matchMedia: () => ({ matches: false }), localStorage: { getItem: () => null, setItem() {} }, addEventListener() {}, requestAnimationFrame() {},
    ResizeObserver: class { observe() {} }, navigator: {}, location: { hash: '' }, innerWidth: 800, innerHeight: 600, devicePixelRatio: 1, performance, structuredClone, setTimeout, clearTimeout,
  });
  context.window = context;
  installDeterministicMath(vm.runInContext('Math', context));
  const hook = `if(location.hash==='#debug')`, source = patch(legacyScript(root));
  if (!source.includes(hook)) throw new Error('Debug hook not found in the original script');
  vm.runInContext(source.replace(hook, () => `globalThis.engine={get G(){return G},get L(){return L},get M(){return M},newGame,setDifficulty(v){dif=v},setPlanning(v){planning=v},update,order,runPlan,useItem,give,dropItem,dropBody,noise,get mode(){return mode},clearMode(){mode=null},takeEvents(){const e=events;events=[];return e},setRandom(f){Math.random=f}};${hook}`), context);
  return Object.assign(context.engine, { takeMessages: () => messages.splice(0) });
}
