/**
 * Drives one implementation of the simulation (the original script or the refactored modules)
 * through fixed orders and records what happened. Both sides run exactly this code.
 */
import { createHash } from 'node:crypto';
import { seeded } from '../support/deterministic-math.ts';

/** What the driver needs from an implementation. State is `any`: the original is untyped. */
export interface Engine {
  readonly G: any;
  readonly L: any;
  readonly M: any;
  newGame(mission: number): void;
  setDifficulty(level: number): void;
  setPlanning(on: boolean): void;
  update(dt: number): void;
  order(unit: any, order: any, now?: number): void;
  runPlan(who?: any): void;
  useItem(unit: any, item: string): void;
  give(from: any, to: any, item: string): void;
  dropItem(unit: any, item: string): void;
  dropBody(unit: any): void;
  noise(x: number, y: number, r: number, deep?: number): void;
  /** Aiming mode, set by some items. */
  readonly mode: string | null;
  clearMode(): void;
  /** Returns and clears the queued effects. */
  takeEvents(): any[];
  /** Returns and clears the messages shown to the player. */
  takeMessages(): string[];
  /** Replaces Math.random as the simulation sees it. */
  setRandom(random: () => number): void;
}

export interface Scenario { name: string; mission: number; difficulty: number; seed: number; ticks: number; kind: 'orders' | 'objectives' | 'tracks' | 'bot' }

export const SCENARIOS: Scenario[] = [0, 1, 2].flatMap(mission => [
  { name: `m${mission}-orders`, mission, difficulty: 1, seed: 11 + mission, ticks: 3600, kind: 'orders' as const },
  { name: `m${mission}-objectives`, mission, difficulty: 0, seed: 21 + mission, ticks: 9000, kind: 'objectives' as const },
  // footprints and dogs only exist from the second mission on
  ...(mission ? [{ name: `m${mission}-tracks`, mission, difficulty: 1, seed: 51 + mission, ticks: 6000, kind: 'tracks' as const }] : []),
  { name: `m${mission}-bot-normal`, mission, difficulty: 1, seed: 31 + mission, ticks: 9000, kind: 'bot' as const },
  { name: `m${mission}-bot-hard`, mission, difficulty: 2, seed: 41 + mission, ticks: 9000, kind: 'bot' as const },
]);

export interface Recording {
  /** Hash of the freshly built map and mission. */
  start: string;
  /** Running hash of the full state, one per second of game time. */
  hashes: string[];
  /** Readable snapshots every ten seconds, to see where a run went astray. */
  trace: string[];
  messages: string[];
  events: Record<string, number>;
  end: { t: number; over: unknown; kills: number; tied: number; alarms: number };
}

const DT = 1 / 30;
const short = (v: number) => Math.round(v * 100) / 100;

/** A fixed list of orders per mission: [tick, hero, order]. Health is topped up so that no run ends early. */
const ORDERS: [number, string, any][][] = [
  [[5, 'g', { k: 'move', x: 8.5, y: 28.5 }], [10, 'n', { k: 'move', x: 14.5, y: 30.2, run: true }], [300, 'g', { k: 'move', x: 14.6, y: 30 }], [420, 'n', { k: 'arrow', foe: 'f0' }],
    [700, 'g', { k: 'bolas', foe: 'f3' }], [900, 'g', { k: 'tie', foe: 'f3' }], [1200, 'g', { k: 'loot', foe: 'f3' }], [1400, 'n', { k: 'move', x: 20.5, y: 21.5 }], [1700, 'g', { k: 'use', obj: 'corral' }], [2200, 'n', { k: 'coin', x: 24, y: 18 }]],
  [[5, 's', { k: 'move', x: 14, y: 31 }], [10, 'n', { k: 'move', x: 11, y: 34 }], [200, 'g', { k: 'move', x: 17, y: 34 }], [500, 's', { k: 'talk', foe: 'f0' }], [800, 's', { k: 'drug', foe: 'f0' }],
    [900, 'g', { k: 'tie', foe: 'f0' }], [1300, 'j', { k: 'move', x: 6, y: 28 }], [1500, 'j', { k: 'use', obj: 'guns' }], [2000, 'n', { k: 'arrow', foe: 'f1' }], [2300, 'j', { k: 'keg', x: 14, y: 30 }], [2500, 'j', { k: 'move', x: 6, y: 34, run: true }]],
  [[5, 'g', { k: 'move', x: 31, y: 36 }], [10, 'n', { k: 'move', x: 30, y: 28.6 }], [60, 's', { k: 'move', x: 33, y: 31 }], [500, 'n', { k: 'arrow', foe: 'f0' }], [800, 'g', { k: 'bolas', foe: 'f1' }], [1000, 'g', { k: 'tie', foe: 'f1' }],
    [1300, 'j', { k: 'shot', foe: 'f2' }], [1700, 'n', { k: 'move', x: 4.5, y: 17.5 }], [2300, 's', { k: 'heal', unit: 'g' }], [2600, 'j', { k: 'keg', x: 24, y: 35 }]],
];

function giveOrders(e: Engine, mission: number, tick: number): void {
  heal(e);
  for (const [at, who, o] of ORDERS[mission]!) if (at === tick) { const u = e.G.units.find((q: any) => q.id === who); if (u) e.order(u, { ...o }) }
  if (tick === 250) for (const u of e.G.units) if (!u.npc && u.k !== 'g') u.low = 1;
}

/** Puts heroes next to each objective in turn and completes the mission. */
function doObjectives(e: Engine, tick: number): void {
  const { G, L } = e; heal(e);
  if (tick % 60 !== 30) return;
  // first the commander, who has to be down before he can be tied, and then his orderly
  const g = G.units.find((q: any) => q.k === 'g'), boss = G.foes.find((f: any) => f.named === L.boss), aide = G.foes.find((f: any) => f.named === 'ros');
  for (const [f, k, at] of [[boss, 'tie', 30], [aide, 'loot', 90]] as const) if (f && tick === at) {
    f.down = 'out'; f.dt = 90; f.path = []; g.x = f.x + .4; g.y = f.y; g.path = []; e.order(g, { k, foe: f.id }); return;
  }
  const open = L.objs.filter((o: any) => !o.exit && !G.objs[o.id].done && !(o.id === 'carts' && G.objs.carts.go));
  const heroes = G.units.filter((u: any) => !u.npc && !u.gone);
  if (!open.length) {
    if (G.objs.carts && !G.objs.carts.done) return;
    const [x, y, w, h] = L.exit; for (const u of heroes) e.order(u, { k: 'move', x: x + w / 2, y: y + h / 2 }), u.x = x + w / 2, u.y = y + h / 2, u.path = [];
    return;
  }
  const o = open[0], u = heroes.find((q: any) => o.who ? o.who.includes(q.k) : o.blow ? q.k === 'j' : q.k === 'g');
  if (!u || u.act || u.ord || G.kegs.length) return;
  u.x = o.x + .2; u.y = o.y + (o.blow ? 0 : .3); u.path = [];
  if (o.blow) { u.ammo.keg = 2; e.order(u, { k: 'keg', x: u.x, y: u.y }) } else e.order(u, { k: 'use', obj: o.id });
}

/** Leaves a wet trail where a patrol is about to pass, then takes the hero away. */
function leaveTracks(e: Engine, tick: number): void {
  const { G, L } = e, u = G.units.find((q: any) => q.k === 'n'), step = tick % 450; heal(e);
  if (step === 10) {
    const calm = G.foes.filter((f: any) => !f.down && !f.named && !f.esc && f.st === 'patrol' && f.route.length > 1), f = calm[(tick / 450 | 0) % (calm.length || 1)]; if (!f) return;
    const [x, y] = f.route[(f.ri + 1) % f.route.length]; u.x = x; u.y = y; u.lp = null; u.low = 1; e.order(u, { k: 'move', x: x + 3, y: y + 1 });
  }
  if (step > 10 && step < 100) u.wet = 5;
  if (step === 100) { u.path = []; u.x = L.exit[0] + 1; u.y = L.exit[1] + 1; u.lp = null }
}

function heal(e: Engine): void {
  for (const u of e.G.units) if (u.hp > 0) { u.hp = 9; if (e.G.t % 5 < DT) for (const k in u.ammo) u.ammo[k] = Math.max(1, u.ammo[k]) }
}

const ITEMS = ['charque', 'mate', 'coin', 'uniform', 'orders', 'arrows', 'bolas', 'cana', 'powder'];
const SKILLS: Record<string, string[]> = { g: ['tie', 'tie', 'bolas', 'grab', 'grab'], n: ['arrow', 'call'], s: ['talk', 'drug', 'heal'], j: ['keg', 'shot'], m: [] };

/** A seeded player that tries everything: every skill, item, accident, house and plan. */
function bot(e: Engine, tick: number, r: () => number): void {
  heal(e); if (tick % 20) return;
  const { G, L, M } = e, pickOne = <T>(l: T[]): T | undefined => l[r() * l.length | 0];
  const heroes = G.units.filter((u: any) => !u.npc && u.hp > 0), u = pickOne<any>(heroes);
  if (!u || u.act) return;
  // stand beside the target now and then, or nothing would be reached in time
  const beside = (t: any) => { if (t && !u.gone && r() < .7) { u.x = t.x + .5; u.y = t.y + .4; u.path = [] } };
  const plan = r() < .12; if (plan) e.setPlanning(true);
  const foe = (ok: (f: any) => boolean) => pickOne<any>(G.foes.filter((f: any) => !f.carried && ok(f)));
  const roll = r() * 15 | 0;
  if (roll < 3) e.order(u, { k: 'move', x: r() * M.w, y: r() * M.h, run: r() < .4 });
  else if (roll < 6) {
    const k = pickOne(SKILLS[u.k]!);
    if (k === 'call') e.noise(u.x, u.y, 7, 1);
    else if (k === 'keg') e.order(u, { k, x: u.x + 1, y: u.y });
    else if (k === 'heal') { const v = pickOne<any>(heroes); beside(v); e.order(u, { k, unit: v.id }) }
    else if (k === 'grab') { if (u.carry) e.dropBody(u); else { const f = foe(q => q.down); if (f) { beside(f); e.order(u, { k, foe: f.id }) } } }
    else if (k) { const f = foe(q => k === 'tie' || !q.down); if (f) { beside(f); e.order(u, { k, foe: f.id }) } }
  }
  else if (roll === 6) { const f = foe(q => q.down && q.loot.length); if (f) { beside(f); e.order(u, { k: 'loot', foe: f.id }) } }
  else if (roll === 7) { const b = pickOne<any>(G.loot.filter((q: any) => q.items.length)); if (b) { beside(b); e.order(u, { k: 'loot', box: b.id }) } }
  else if (roll === 8) { const h = pickOne<any>(G.haz.filter((q: any) => !q.done)); if (h && r() < .4) { beside(h); e.order(u, { k: h.ty === 'wasps' ? 'hit' : 'haz', haz: h.id }) } }
  else if (roll === 9) { const b = pickOne<any>(G.bld); beside(b); e.order(u, { k: b.known || r() < .4 ? 'enter' : 'peek', bld: b.id }) }
  else if (roll === 10) { const i = pickOne(ITEMS)!; if (r() < .5) u.inv[i] = 1; if (i === 'charque') u.hp = 2; e.useItem(u, i); if (e.mode) { e.order(u, { k: 'coin', x: u.x + r() * 6 - 3, y: u.y + r() * 6 - 3 }); e.clearMode() } }
  else if (roll === 11) { const d = pickOne<any>(G.dogs); if (d) { if (r() < .5) { u.inv.charque = 1; e.order(u, { k: 'feed', dog: d.id }) } beside(d) } }
  else if (roll === 12) { const i = Object.keys(u.inv)[0], v = pickOne<any>(heroes); if (i) { if (r() < .5) e.dropItem(u, i); else { beside(v); e.give(u, v, i) } } }
  else if (roll === 13) u.low = u.low ? 0 : 1;
  else { const o = pickOne<any>(L.objs.filter((q: any) => q.x && !q.blow && q.id !== 'carts')); if (o && r() < .3 && (!o.who || o.who.includes(u.k))) { beside(o); e.order(u, { k: 'use', obj: o.id }) } }
  if (plan) { for (const v of heroes) if (v !== u && r() < .6) { e.order(v, { k: 'move', x: v.x + r() * 6 - 3, y: v.y + r() * 6 - 3 }); if (v.k === 'g') { const f = foe(q => !q.down); if (f) e.order(v, { k: 'bolas', foe: f.id }) } } e.runPlan(r() < .3 ? u : undefined); e.setPlanning(false) }
}

export function play(e: Engine, s: Scenario): Recording {
  e.setRandom(seeded(s.seed)); e.setDifficulty(s.difficulty); e.setPlanning(false); e.clearMode(); e.takeMessages();
  e.newGame(s.mission); e.takeEvents();
  const r = seeded(s.seed * 7919), events: Record<string, number> = {}, messages: string[] = [], hashes: string[] = [], trace: string[] = [];
  const hash = (v: unknown) => createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0, 12);
  const start = hash([e.G, e.M.w, e.M.h, e.M.t, e.M.st, e.M.fires]);
  let run = '';
  for (let tick = 1; tick <= s.ticks && !e.G.over; tick++) {
    if (s.kind === 'orders') giveOrders(e, s.mission, tick); else if (s.kind === 'objectives') doObjectives(e, tick); else if (s.kind === 'tracks') leaveTracks(e, tick); else bot(e, tick, r);
    // Known quirk of the original: if two heroes search the same box, the slower one's turn throws
    // and the rest of that tick is skipped. The frame loop survives it, so the driver does too.
    try { e.update(DT) } catch { events['throw'] = (events['throw'] ?? 0) + 1 }
    const ev = e.takeEvents(), said = e.takeMessages();
    for (const v of ev) events[v.k] = (events[v.k] ?? 0) + 1;
    for (const m of said) messages.push(`${tick} ${m}`);
    if (tick % 30 === 0 || e.G.over) { run = hash([run, e.G, ev]); hashes.push(run) }
    if (tick % 300 === 0) trace.push(`${tick} ` + [...e.G.units, ...e.G.foes].map((q: any) => `${q.id}:${short(q.x)},${short(q.y)}${q.down ? '/' + q.down : q.st && q.st !== 'patrol' ? '/' + q.st : ''}`).join(' '));
  }
  const { t, over, kills, tied, alarms } = e.G;
  return { start, hashes, trace, messages, events, end: { t: short(t), over, kills, tied, alarms } };
}
