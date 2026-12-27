/** Lookups and rules that several systems share. */
import type { Effect, Foe, House, Order, Unit } from './types';
import type { AbilityId } from '../data/skills';
import type { Text } from '../core/i18n';
import { DIF } from '../data/difficulty';
import { ROLES } from '../data/roles';
import { ABI, RSN } from '../data/skills';
import { isRuined } from './sabotage';
import { cannotPlay } from './song';
import { sim } from './state';

export const isBoss=(f: Foe)=>f.named&&f.named!=='ros',bossUp=()=>sim.G.foes.find(f=>f.named===sim.L.boss&&!f.down);
export const rule=()=>DIF[sim.G?.dif??1];
export const fx=(k: string,o: Omit<Effect, 'k'>={})=>sim.events.push({k,...o});
export const foeById=(i: string|null|undefined)=>sim.G.foes.find(f=>f.id===i),unit=(i: string|null|undefined)=>sim.G.units.find(u=>u.id===i);
export const heroesIn=(b: House)=>sim.G.units.filter(u=>u.in===b.id&&u.hp>0),storedIn=(b: House)=>sim.G.foes.filter(f=>f.stored===b.id);
export const known=(u: Unit)=>u.k==='s'&&u.blown<=0;
export const syncing=()=>sim.G.units.filter(v=>v.hp>0&&(v.ord?.sync||v.queue?.some(q=>q.sync)));
/** What an order points at: a guard, a box, an objective… or just a place. */
export type Target = any;
export function tgtOf(o: Order): Target|undefined{if(o.dog)return sim.G.dogs.find(d=>d.id===o.dog&&d.st!=='eat');if(o.haz)return sim.G.haz.find(h=>h.id===o.haz&&!h.done&&!h.roll);if(o.bld)return sim.G.bld.find(b=>b.id===o.bld);if(o.box)return sim.G.loot.find(b=>b.id===o.box&&b.items.length);if(o.foe)return foeById(o.foe);if(o.unit)return unit(o.unit);if(o.work!=null)return isRuined(o.work)?undefined:sim.L.works?.[o.work];if(o.obj)return sim.L.objs.find(q=>q.id===o.obj);return o as Target}
export function blocked(u: Unit,k: AbilityId): Text|null{const a=ABI[k];if(!a)return null;if(u.in)return RSN.inside;if(u.carry&&k!=='grab')return RSN.carry;if(k==='coin'&&!u.inv.coin||k==='feed'&&!u.inv.charque)return RSN.ammo;if(k in u.ammo&&u.ammo[k]!<=0)return RSN.ammo;if(k==='shot'&&u.cd>0)return RSN.reload;if(k==='song')return cannotPlay(u);return null}
/** Why a guard the story needs cannot be treated like this, or null. */
export function refuse(k: string,f: Foe): Text|null{const r=f.role&&ROLES[f.role];if(!r)return null;if(k==='arrow'||k==='shot')return r.alive;if(r.stay&&(k==='tie'||k==='grab'))return r.stay;return r.lure&&k==='tie'&&!f.out?r.lure:null}
export const okFoe=(k: string,f: Foe)=>refuse(k,f)?false:k==='loot'?!!f.down&&!f.carried&&f.loot.length>0:k==='grab'?!!f.down&&!f.carried:k==='tie'?f.down!=='tied'&&f.down!=='dead'&&!(isBoss(f)&&!f.down):(k==='arrow'||k==='shot')&&f.named?false:!f.down&&(k!=='talk'||f.ty==='s');
export const inExit=(u: { x: number; y: number })=>{const[a,b,w,h]=sim.L.exit;return u.x>=a&&u.y>=b&&u.x<=a+w&&u.y<=b+h};
