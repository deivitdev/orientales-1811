/** Creates guards. */
import type { Foe, FoeKind, Waypoint } from './types';
import type { ItemId } from '../data/items';
import { ITEMS } from '../data/items';
import { sim } from './state';

// what a guard carries; only items that someone in this mission can use
function rollLoot(ty: FoeKind): ItemId[]{const own=(k: ItemId)=>!ITEMS[k].own||ITEMS[k].own in sim.L.team,pool=(['charque','charque','coin','coin','coin','mate','uniform','cana','arrows','arrows','bolas','powder'] as ItemId[]).filter(own),one=()=>pool[Math.random()*pool.length|0];return ty==='o'?['orders','uniform',one()]:Math.random()<.4?[one(),one()]:[one()]}
/** He gets a copy of his round: he shifts a point that he cannot reach, and the mission has to start the same every time. */
export const mkFoe=(id: string,ty: FoeKind,route: Waypoint[]): Foe=>({loot:rollLoot(ty),wary:0,srch:null,at:0,deep:3,help:null,seen:0,dtm:0,missed:0,id,ty,x:route[0][0],y:route[0][1],ang:route[0][3]??0,route:route.map(p=>[...p] as Waypoint),ri:0,wait:1+(route[0][2]||0)*.5,st:'patrol',tm:0,met:0,path:[],down:null,dt:0,found:0,cd:0,aim:0,shout:0,hold:0,talk:null,tx:0,ty2:0,ph:0,rp:0});
