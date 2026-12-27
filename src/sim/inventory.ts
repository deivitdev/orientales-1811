/** Finding, using, giving and dropping items. */
import type { HeroId } from '../data/skills';
import type { Point, Unit } from './types';
import type { ItemId } from '../data/items';
import type { Text } from '../core/i18n';
import { tr } from '../core/i18n';
import { hyp } from '../core/math';
import { ITEMS, SLOTS, STACK } from '../data/items';
import { HERO, RSN } from '../data/skills';
import { LASTS, word } from '../data/tuning';
import { say } from './host';
import { findPath } from './path';
import { fx, rule } from './rules';
import { session, sim } from './state';
import { seesUnit } from './vision';

export const itemName=(k: ItemId)=>tr(ITEMS[k].n);
// true if it fitted: refills the owner's skill, or goes into a slot
export function gain(u: Unit,k: ItemId){const I=ITEMS[k];if(I.own===u.k){u.ammo[I.ab!]=(u.ammo[I.ab!]||0)+I.q!;return true}if(!u.inv[k]&&Object.keys(u.inv).length>=SLOTS||u.inv[k]!>=STACK)return false;u.inv[k]=(u.inv[k]||0)+1;return true}
export function lose(u: Unit,k: ItemId){if(--u.inv[k]!<=0)delete u.inv[k]}
export function takeAll(u: Unit,src: { items: ItemId[] }){const got: ItemId[]=[];src.items=src.items.filter(k=>{if(gain(u,k)){got.push(k);return false}return true});got.forEach((k,q)=>fx('gain',{x:u.x,y:u.y,text:'+ '+itemName(k),c:ITEMS[k].c,q}));if(got.length)say([HERO[u.k as HeroId].n+' found: '+got.map(itemName).join(', '),HERO[u.k as HeroId].n+' encontró: '+got.map(itemName).join(', ')]);if(src.items.length)say(['The inventory is full','El inventario está lleno'])}
export function showRoutes(sec: number){sim.G.routes=sec;sim.G.lines=sim.G.foes.filter(f=>!f.down&&f.route.length>1).map(f=>{const o: Point[]=[[...f.route[0].slice(0,2)] as Point];f.route.forEach((w,q)=>{const n=f.route[(q+1)%f.route.length];if(f.route.length>2||!q)o.push(...findPath(w[0],w[1],n[0],n[1]))});return{id:f.id,p:o}});fx('ok')}
/** What Rosales knows: the patrols, and who is in each house. */
export function rosales(at: { x: number; y: number }){showRoutes(LASTS.routes);sim.G.bld.forEach(b=>b.known=1);fx('gain',{x:at.x,y:at.y,text:tr(['Rosales\' news','Los datos de Rosales']),c:'#ffe9a0',q:3})}
export const cantUse=(u: Unit,k: ItemId): Text|null=>k==='charque'&&u.hp>=rule().hp?['Health is already full','Ya tiene la salud completa']:k==='orders'&&sim.G.routes>5?['The routes are already on the map','Los recorridos ya están en el mapa']:k==='uniform'&&u.disg>5?['Already wearing one','Ya lleva uno puesto']:k==='mate'&&u.fast>5?['Still has strength','Todavía tiene fuerzas']:u.in&&k==='coin'?RSN.inside:null;
export function useItem(u: Unit|null|undefined,k: ItemId){if(!u?.inv[k]||sim.G.over)return;const I=ITEMS[k],no=cantUse(u,k);if(no){say(no);return}
 if(I.own){say([HERO[I.own].n+' has to use this: give it over',HERO[I.own].n+' es quien lo usa: pasáselo']);return}
 if(k==='coin'){session.mode=session.mode==='coin'?null:'coin';if(session.mode)say(['Choose where to throw it','Elegí dónde tirarla']);return}
 if(k==='charque'){u.hp++;fx('talk')}
 if(k==='mate'){u.fast=LASTS.mate;fx('talk')}
 if(k==='uniform'){const seen=sim.G.foes.some(f=>!f.down&&seesUnit(f,u));u.blown=seen?LASTS.known:0;u.disg=LASTS.uniform+u.blown;fx('talk');if(seen)say([`They saw you change: for ${word(LASTS.known)[0]} seconds they still know you`,`Te vieron cambiarte: por ${word(LASTS.known)[1]} segundos todavía te reconocen`])}
 if(k==='orders')showRoutes(LASTS.routes);
 fx('gain',{x:u.x,y:u.y,text:itemName(k),c:I.c,q:0});lose(u,k)}
export const giveTo=(u: Unit)=>sim.G.units.filter(v=>v!==u&&!v.npc&&v.hp>0&&hyp(v.x-u.x,v.y-u.y)<2.4);
export function give(u: Unit|null|undefined,v: Unit,k: ItemId){if(!u?.inv[k]||!giveTo(u).includes(v))return;if(gain(v,k)){lose(u,k);fx('gain',{x:v.x,y:v.y,text:'+ '+itemName(k),c:ITEMS[k].c,q:0});fx('talk')}else say(['There is no room','No le entra'])}
export function dropItem(u: Unit|null|undefined,k: ItemId){if(!u?.inv[k])return;lose(u,k);let b=sim.G.loot.find(b=>b.ty==='sack'&&hyp(b.x-u.x,b.y-u.y)<.8);if(!b){b={id:'b'+sim.G.loot.length+'d',ty:'sack',x:u.x,y:u.y,items:[]};sim.G.loot.push(b)}b.items.push(k)}
/** Whether anyone could still find or hand over this item. */
export const itemLeft=(k: ItemId)=>[...sim.G.units.flatMap(u=>Object.keys(u.inv)),...sim.G.loot.flatMap(b=>b.items),...sim.G.foes.flatMap(f=>f.loot)].includes(k);
export const count=(l: ItemId[])=>Object.entries(l.reduce((o,k)=>(o[k]=(o[k]||0)+1,o),{} as Record<string,number>)).map(([k,n])=>itemName(k as ItemId)+(n>1?' × '+n:'')).join(', ');
