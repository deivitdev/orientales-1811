/** Objectives: where they are, who can fulfil them and how, and when a mission can no longer be won. */
import type { AbilityId } from '../data/skills';
import type { ItemId } from '../data/items';
import type { Text } from '../core/i18n';
import type { Foe, Objective, Order, StaticKind, Technique, Unit } from './types';
import { tr } from '../core/i18n';
import { hyp } from '../core/math';
import { short } from '../data/history';
import { HERO } from '../data/skills';
import { CLOUD } from '../data/tuning';
import { noise } from './alert';
import { settle } from './bridge';
import { host, say } from './host';
import { itemLeft, rosales } from './inventory';
import { passages } from './map';
import { findPath } from './path';
import { foeById, fx, isBoss, rule, unit } from './rules';
import { smoky } from './smoke';
import { plays } from './song';
import { sim } from './state';

type By<K extends Technique['k']> = Objective & { by: Extract<Technique, { k: K }> };
const pending = <K extends Technique['k']>(k: K) => sim.L.objs.filter((o): o is By<K> => o.by?.k === k && !sim.G.objs[o.id]!.done);
const foeId = (n: number) => 'f' + n;

/** Whether everything that comes before this objective is done. */
export const ready = (o: Objective) => !o.need || o.need.every(n => sim.G.objs[n]!.done);
/** Its name for the player, who may not know yet what it is about. */
export const label = (o: Objective): Text => o.later && !ready(o) ? o.later : o.n;
/** Where the player has to look for it now: a person who moves, or a place. Null while it is not known. */
export function spot(o: Objective): { x: number; y: number } | null {
  if (o.exit || sim.G.objs[o.id]!.go || !ready(o) && o.later) return null; // the carts are on their way: nothing left to do there
  if (o.by?.k === 'heal') return sim.G.units.find(u => u.k === 'scout') ?? null;
  if (o.by?.k === 'drug') return foeById(foeId(o.by.foe)) ?? null;
  if (o.by?.k === 'bring') { const f = foeById(foeId(o.by.foe)); if (f && f.down !== 'tied') return f }
  return { x: o.x!, y: o.y! };
}
/** Whether an objective has put a thing on the map out of use: the bell without its rope, the beacon without its lookout. */
export const spent = (kind: StaticKind): boolean => sim.L.objs.some(o => o.prop === kind && !!sim.G.objs[o.id]!.done);
/** Whether the objective only advances while another hero helps. */
export const waits = (o: Objective) => o.hold != null || !!o.veil || !!o.tune;
/** False while the objective needs a second hero who is not doing his or her part. */
export function holding(o: Objective): boolean {
  if (o.hold != null) { const f = foeById(foeId(o.hold)); if (!f || f.down || !f.talk) return false }
  return (!o.veil || smoky(o.x!, o.y!)) && (!o.tune || plays(o.tune.at, o.tune.r, o.tune.foes));
}
/** The objective for which this guard has to be brought somewhere, if any. */
export const wanted = (f: Foe) => pending('bring').find(o => foeId(o.by.foe) === f.id);

/** The fourth honour: what it asks for, how it reads in the results, and whether it stands now. `keep`: it stands from the start and can only be lost. */
export function honour(): { ok: boolean; keep?: boolean; opt: Text; n: Text } {
  const { G, L } = sim, b = L.bonus;
  if (b) return { ok: b.k === 'silence' ? !G.shots : b.k === 'alone' ? !G.waves : G.tied >= (b.v ?? 1), keep: b.k === 'silence' || b.k === 'alone', opt: b.opt, n: b.n };
  const who = L.boss ? [0, 1].map(k => short(L.boss!, k as 0 | 1)) : ['', ''];
  return { ok: !!G.bossTied, opt: ['Optional: tie up ' + who[0], 'Opcional: atá a ' + who[1]], n: ['Commander outwitted: tied up', 'Jefe burlado: quedó atado'] };
}

const veils = () => sim.L.objs.filter(o => o.veil && !sim.G.objs[o.id]!.done);
/** Whether what is left of a skill has to be kept, all of it, for the objectives. */
export const spoken = (u: Unit, k: AbilityId): boolean => u.ammo[k]! > 0 && u.ammo[k]! <= reserved(k);
/** How many uses of a skill have to be kept for the objectives that depend on it. */
export function reserved(k: AbilityId): number {
  if (k === 'arrow' || k === 'heal' || k === 'drug') return pending(k).length;
  if (k === 'smoke') return pending(k).length + veils().length;
  // a commander has to be brought down before he can be tied up
  return k === 'bolas' ? pending('bring').filter(o => { const f = foeById(foeId(o.by.foe)); return f && isBoss(f) && !f.down }).length : 0;
}
const KEEP: Partial<Record<AbilityId, Text>> = {
  arrow: ['Keep the last arrow: the mission needs it', 'Guardá la última flecha: la misión la necesita'],
  heal: ['Keep the last herbs: the wounded scout needs them', 'Guardá los últimos yuyos: son para el herido'],
  drug: ['Keep the last caña: the mission needs it', 'Guardá la última caña: la misión la necesita'],
  smoke: ['Keep the last smoke arrow for the objective, and have everyone in place before you use it', 'Guardá la última flecha de humo para el objetivo, y tirala cuando estén todos en su lugar'],
  bolas: ['Keep the last bolas for the commander', 'Guardá las últimas boleadoras para el comandante'],
};
/** Why this order cannot be given, or null. Orders that are only being planned may depend on earlier steps. */
export function cannot(u: Unit, o: Order, live: boolean): Text | null {
  const b = o.obj ? sim.L.objs.find(q => q.id === o.obj) : undefined;
  if (b) {
    if (b.who && !b.who.includes(u.k as never)) return [HERO[b.who[0]!].n + ' has to do this', HERO[b.who[0]!].n + ' tiene que hacer esto'];
    if (live && !ready(b)) return !waits(b) && !b.by && b.why || first(b);
    if (b.by && o.k !== b.by.k && !(o.k === 'use' && (b.by.k === 'call' || b.by.k === 'sabotage' || b.by.k === 'bring' && (!live || !!u.carry && u.carry === foeId(b.by.foe))))) return b.why!;
    if (o.k === 'arrow' && b.by?.k !== 'arrow') return b.why ?? null;
  }
  // putting him to sleep too early would only waste the caña
  const early = live && o.k === 'drug' && pending('drug').find(q => foeId(q.by.foe) === o.foe && !ready(q)); if (early) return first(early);
  const k = o.k === 'hit' && !u.inv.coin ? (u.k === 'n' ? 'arrow' : 'bolas') : o.k as AbilityId, keep = KEEP[k] && reserved(k);
  if (!keep || !(k in u.ammo) || u.ammo[k]! <= 0 || u.ammo[k]! > keep || o.k === k && (!live && k === 'smoke' || meant(o))) return null;
  return KEEP[k]!;
}
/** What has to be done before this objective, as a sentence. */
export const first = (o: Objective): Text => { const n = sim.L.objs.filter(q => o.need!.includes(q.id) && !sim.G.objs[q.id]!.done).map(label); return ['First: ' + n.map(t => t[0]).join('; '), 'Primero: ' + n.map(t => t[1]).join('; ')] };
/** Whether the order is the very one an objective waits for. */
function meant(o: Order): boolean {
  if (o.k === 'arrow') return !!o.obj;
  if (o.k === 'smoke') return pending('smoke').some(q => ready(q) && over(q, o)) || veils().some(q => ready(q) && hyp(q.x! - o.x!, q.y! - o.y!) < CLOUD.r && sim.G.units.some(u => (!q.who || q.who.includes(u.k as never)) && !u.npc && !u.gone && hyp(u.x - q.x!, u.y - q.y!) < NEAR));
  if (o.k === 'heal') return unit(o.unit)?.k === 'scout';
  const f = foeById(o.foe); if (!f) return false;
  return o.k === 'drug' ? pending('drug').some(q => foeId(q.by.foe) === f.id) || isBossWanted(f) : isBossWanted(f);
}
const isBossWanted = (f: Foe) => !!isBoss(f) && !!wanted(f);
/** How close the hero who works under the smoke has to be before the last arrow is used. */
const NEAR = 5;
const over = (o: Objective, at: { x?: number; y?: number }) => hyp(o.x! - at.x!, o.y! - at.y!) < 2;

/** The guards who keep watch somewhere else once this is done. */
export function regroup(o?: Objective): void { for (const [n, to] of Object.entries(o?.regroup ?? {})) post(+n, to) }
/** Gives a guard another place to keep watch. */
function post(n: number, to: readonly [number, number]): void {
  const f = foeById(foeId(n)); if (!f) return;
  Object.assign(f, { route: [[...to, 5]], ri: 0, wait: 5 }); if (!f.down && f.st === 'patrol') f.path = [];
}
/** A hero has used a technique: on a person, on an objective, or at a place. */
export function byTechnique(k: 'call' | 'smoke' | 'arrow' | 'heal' | 'drug', at: string | { x: number; y: number }): void {
  for (const o of pending(k)) if (ready(o) && (typeof at !== 'string' ? over(o, at) : o.by.k === 'drug' ? at === foeId(o.by.foe) : o.by.k === 'heal' || at === o.id)) {
    if (o.by.k === 'smoke' && o.by.to) post(o.by.foe!, o.by.to);
    doneObj(o.id);
  }
}
/** Where a prisoner is kept once he has been brought: out of sight, and nobody looks for him any more. */
const AWAY = 'away';
/** What the game itself has to notice: a prisoner brought to his place, and a herd that is free to go. */
export function goals(): void {
  for (const o of pending('bring')) {
    const f = foeById(foeId(o.by.foe));
    if (f?.down === 'tied' && (!f.carried || f.stored) && ready(o) && hyp(f.x - o.x!, f.y - o.y!) <= o.by.r) { f.carried = 1; f.stored = AWAY; f.missed = 1; if (f.named === 'ros') rosales(f); doneObj(o.id) }
  }
  for (const o of sim.L.objs) if (o.lasts && sim.G.objs[o.id]!.done) {
    const s = sim.G.objs[o.id]!; s.at ??= sim.G.t;
    if (sim.G.t - s.at > o.lasts && sim.L.objs.some(q => q.need?.includes(o.id) && !q.exit && !sim.G.objs[q.id]!.done)) { s.done = 0; s.p = 0; delete s.at; if (o.shut) say(o.shut) }
  }
  if (sim.G.yielded) for (const b of sim.G.bld) b.guard = 0; // they lay down their arms indoors too
  if (sim.L.yields && !sim.G.yielded && sim.L.objs.every(o => o.exit || sim.G.objs[o.id]!.done)) {
    sim.G.yielded = 1; sim.G.alarm = 0; say(sim.L.yields, 1);
    for (const f of sim.G.foes) Object.assign(f, { hold: 1e9, st: 'patrol', met: 0, shout: 0, talk: null, mark: 0, path: [] });
    for (const d of sim.G.dogs) Object.assign(d, { st: 'eat', t: 1e9, met: 0, path: [] });
  }
  const h = sim.L.herd;
  if (h && sim.G.herd == null && h.after.every(n => sim.G.objs[n]!.done)) { sim.G.herd = sim.G.t; if (!h.stay) noise(h.at[0], h.at[1], h.loud ?? 6); say(h.say) }
}
/** Why the mission cannot be completed any more, or null. */
export function deadEnd(): Text | null {
  const left = (item: ItemId) => itemLeft(item) || sim.G.bld.some(b => b.items.includes(item));
  const out = (k: AbilityId, item?: ItemId) => !sim.G.units.some(u => u.ammo[k]! > 0 || u.act?.k === k) && !(item && left(item));
  if (pending('arrow').length && out('arrow', 'arrows')) return ['There are no arrows left, and only an arrow can do it.', 'No quedan flechas, y solo una flecha puede hacerlo.'];
  if (pending('heal').length && out('heal')) return ['There are no herbs left for the wounded scout.', 'No quedan yuyos para curar al herido.'];
  if (pending('drug').length && out('drug', 'cana')) return ['There is no caña left, and the guard has to fall asleep.', 'No queda caña, y hay que dormir al guardia.'];
  if ((pending('smoke').length || veils().some(o => !smoky(o.x!, o.y!))) && out('smoke', 'straw')) return ['There is no smoke left to cover the job.', 'No queda humo para cubrir el trabajo.'];
  // A commander has to be brought down first: bolas, caña, a blast, or a cart or logs that fall on him. Wasps and fires only move people.
  if (pending('bring').some(o => { const f = foeById(foeId(o.by.foe)); return f && isBoss(f) && !f.down }) && out('bolas', 'bolas') && out('drug', 'cana') && out('keg', 'powder') && !sim.G.kegs.length && sim.G.haz.every(h => h.done || h.ty !== 'cart' && h.ty !== 'wood'))
    return ['Nothing is left that can bring the commander down alive.', 'No queda nada con qué voltear vivo al comandante.'];
  return null;
}

export function doneObj(id: string){const s=sim.G.objs[id]!;if(s.done)return;if(id==='carts'){if(s.go)return;s.go=1;sim.G.units.filter(c=>c.npc).forEach((c,q)=>{c.go=1;c.path=[];let x=c.x,y=c.y;for(const p of[...sim.L.trail??[],[sim.L.dock![0]+.5,sim.L.dock![1]+.5+q*.6]] as const){c.path.push(...findPath(x,y,p[0],p[1]));[x,y]=p}});say(['The carts are moving. Keep the road clear!','Las carretas avanzan. ¡Mantené libre el camino!']);fx('ok');return}
 s.done=1;s.p=0;fx('ok');const o=sim.L.objs.find(o=>o.id===id)!;regroup(o);
 if(id==='free'){sim.G.units.push({id:'m',k:'m',x:30.5,y:11.4,ang:0,hp:rule().hp,low:0,run:0,path:[],ord:null,act:null,ph:0,ammo:{},cd:0,blown:0,carry:null,step:0,inv:{},fast:0,disg:0});say(['The messenger joins you','El chasque se suma al grupo'])}
 // only the original level data has a corral without `herd`: kept so that the recorded runs can be checked
 else if(id==='corral'&&!sim.L.herd){noise(22.5,18,11);say(['The herd is loose! Guards are running to the corral','¡La caballada está suelta! Los guardias corren al corral']);sim.G.herd=sim.G.t}
 else say(o.ok??[tr(['Done: ','Listo: '])+tr(o.n),'Listo: '+o.n[1]]);
 if(sim.L.passages){passages();settle()}
 host.groundChanged()}
