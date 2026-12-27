/** Orders and planning: plans are written down while time stands still, then run together. */
import type { AbilityId } from '../data/skills';
import type { Order, Unit } from './types';
import { tr } from '../core/i18n';
import { ABI } from '../data/skills';
import { cannot } from './goals';
import { FUSE } from '../data/tuning';
import { endSong } from './song';
import { say } from './host';
import { leave } from './houses';
import { findPath } from './path';
import { fx } from './rules';
import { session, sim } from './state';

export function order(u: Unit,o: Order,now?: number){if(sim.G.over||u.npc||u.hp<=0)return;if(o.k==='sabotage'&&o.obj)o={...o,k:'use'};const no=cannot(u,o,!!now||!session.planning);if(no){say(no);return}
 if(session.planning&&!now){u.plan??=[];const l=u.plan[u.plan.length-1];if(o.run&&l?.k==='move'){u.plan[u.plan.length-1]=o;return}if(u.plan.length>=3){say(['Three steps at most for each hero','Tres pasos como máximo por héroe']);return}u.plan.push(o);return}
 if(o.k==='call'){u.cry=1;return} // he calls without stopping what he does
 if(u.act&&u.act.k==='tie')return;const played=u.song!>0;endSong(u);if(o.k==='song'){if(played)return;u.path=[]}if(!now){u.queue=[];u.plan=[]}if(u.in){if((o.k==='enter'||o.k==='peek')&&o.bld===u.in){leave(u);return}leave(u)}u.rdy=0;u.act=null;u.ord=o;u.rp=0;if(o.k==='move'){u.path=findPath(u.x,u.y,o.x!,o.y!,u.k==='n');u.run=o.run?1:0;if(o.run)u.low=0;u.ord=null}else u.run=0}
// ---- planning: orders are written down while time stands still, then run together ----
export function planText(o: Order){return o.k==='move'?tr(o.run?['Run','Correr']:['Move','Moverse']):o.k==='use'?tr(['Objective','Objetivo']):tr(ABI[o.k].n)+(o.k==='keg'?` (${o.long?FUSE.long:FUSE.short} s)`:'')}
export function runPlan(who?: Unit){const us=sim.G.units.filter(u=>u.plan?.length&&(!who||u===who));if(!us.length)return;const finals: Order[]=[];for(const u of us){const q=u.plan!;u.plan=[];const l=q[q.length-1];if(!who&&l.k!=='move'&&l.k!=='call'&&l.k!=='song'){l.sync=1;finals.push(l)}order(u,q[0],1);u.queue=q.slice(1)}
 // every last action is stretched to the same length so that they all land at once
 const D=Math.max(0,...finals.map(o=>o.k==='use'?sim.L.objs.find(q=>q.id===o.obj)!.t!:ABI[o.k as AbilityId].d));for(const o of finals)o.dur=D;if(finals.length===1)finals[0].sync=0;session.planning=false;session.paused=false;fx('ok')}
