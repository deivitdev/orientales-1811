/** One simulation step of a hero or a cart, and what each finished action does. */
import type { AbilityId, HeroId } from '../data/skills';
import type { Target } from './rules';
import type { Order, Unit } from './types';
import type { Text } from '../core/i18n';
import { adiff, hyp } from '../core/math';
import { ABI, HERO, RSN, SPEED } from '../data/skills';
import { alarm, noise } from './alert';
import { CALL, FUSE, LASTS, word } from '../data/tuning';
import { byTechnique, cannot, doneObj, holding, spoken, waits } from './goals';
import { hurt, knock } from './harm';
import { trigger } from './hazards';
import { say } from './host';
import { goIn } from './houses';
import { count, lose, rosales, takeAll } from './inventory';
import { order } from './orders';
import { findPath, los, tileOf, walk } from './path';
import { foeById, fx, okFoe, refuse, rule, syncing, tgtOf } from './rules';
import { ruin } from './sabotage';
import { release } from './smoke';
import { startSong } from './song';
import { sim } from './state';

export function updUnit(u: Unit,dt: number){
 if(u.hp<=0)return;if(u.queue?.length&&!u.ord&&!u.act&&!u.path.length&&!(u.song!>0))order(u,u.queue.shift()!,1);if(u.cry){delete u.cry;if(!u.gone)birdCall(u)}if(u.gone)return;u.cd=Math.max(0,u.cd-dt);u.blown=Math.max(0,u.blown-dt);u.fast=Math.max(0,u.fast-dt);if(u.disg>0&&(u.disg=Math.max(0,u.disg-dt))===0)say([HERO[u.k as HeroId].n+' takes the uniform off',HERO[u.k as HeroId].n+' se saca el uniforme']);
 if(u.npc){if(u.go){if(walk(u,1.05,dt)){u.gone=1}}return}
 if(u.act){const a=u.act,ob=a.o.k==='use'&&sim.L.objs.find(q=>q.id===a.o.obj);if(!ob||holding(ob))a.t-=dt;const T=tgtOf(a.o);if(T&&T!==u&&T.x!=null)u.ang+=adiff(Math.atan2(T.y-u.y,T.x-u.x),u.ang)*Math.min(1,dt*10);if(a.o.k==='use'){sim.G.objs[a.o.obj!].p=1-a.t/a.d}if(a.t<=0){u.act=null;u.ord=null;finish(u,a.o,T)}return}
 if(u.ord?.k==='song'){startSong(u);u.ord=null;return}
 if(u.ord){const o=u.ord,T=tgtOf(o),A=ABI[o.k as AbilityId],r=o.k==='use'?1.45:A.r;
  if(!T||(o.foe&&!okFoe(o.k,T))){const no=T&&o.foe&&refuse(o.k,T);if(no)say(no);u.ord=null;u.path=[];return}
  if(hyp(T.x-u.x,T.y-u.y)<=r&&(o.k==='use'||los(u.x,u.y,T.x,T.y))){u.path=[];if((o.k==='tie'||o.k==='drug')&&!T.down&&T.st==='att'){u.ord=null;say(['He saw you! Get out of sight or use the bolas','¡Te vio! Escondete o usá las boleadoras']);return}if(o.sync){u.rdy=1;if(!syncing().every(v=>v.rdy)){u.ang+=adiff(Math.atan2(T.y-u.y,T.x-u.x),u.ang)*Math.min(1,dt*8);return}o.sync=0}const d=o.dur||(o.k==='use'?T.t:A.d);u.act={k:o.k,o,t:d,d};if(o.k==='use'&&waits(T)){u.act.t=d*(1-sim.G.objs[T.id]!.p);if(!holding(T))say(T.why)}if(o.k==='tie'||o.k==='drug'){T.hold=d+.2;if(T.st!=='att')T.met=0}return}
  u.rdy=0;u.rp!-=dt;if(u.rp!<=0){u.rp=.35;u.path=findPath(u.x,u.y,T.x,T.y,u.k==='n');const e=u.path[u.path.length-1]||[u.x,u.y];if(!o.foe&&!o.unit&&hyp(e[0]-T.x,e[1]-T.y)>r+.1){u.ord=null;say(['No way to get there','No hay cómo llegar'])}}}
 const sw=tileOf(u)==='~',v=u.carry?1.5:u.low?SPEED.low:u.run?SPEED.run:SPEED.walk;
 if(u.path.length){walk(u,(sw?1.5:v)*(u.fast>0?1.3:1),dt);if(u.run&&!u.low&&!u.carry){u.step-=dt;if(u.step<=0){u.step=.45;noise(u.x,u.y,2.8);fx('step',{x:u.x,y:u.y})}}}
 if(u.carry){const b=foeById(u.carry)!;b.x=u.x;b.y=u.y}
}
export function dropBody(u: Unit){const b=foeById(u.carry);u.carry=null;if(b){b.carried=0;b.x=u.x;b.y=u.y;b.found=0}}
/** Ñandú's bird call. Guards nearby come to look, and it is the countersign where a mission asks for one. */
export function birdCall(u: Unit){fx('call',{x:u.x,y:u.y});for(const f of sim.G.foes)if(f.role&&!f.down&&hyp(f.x-u.x,f.y-u.y)<CALL)f.out=1;noise(u.x,u.y,CALL,1);byTechnique('call',u)}
/** What to do about a soldier in a house, for those who are here. */
export function guarded(): Text{const has=(k: string)=>sim.G.units.find(v=>v.k===k&&v.hp>0),g=has('g'),s=has('s'),keep=s&&spoken(s,'drug'),d=s&&!keep&&s.ammo.drug!>0;
 if(g&&d)return['There is a soldier inside. Cimarrón can take him; so can Soledad with drugged caña','Hay un soldado adentro. Cimarrón puede reducirlo; Soledad también, con caña'];
 if(d)return['There is a soldier inside. Soledad can deal with him, with drugged caña','Hay un soldado adentro. Soledad puede reducirlo, con caña'];
 const no: Text=keep?['. The last caña is needed elsewhere, so Soledad should stay out','. La última caña hace falta en otro lado: que Soledad no entre']:['',''];
 return['There is a soldier inside'+(g?'. Cimarrón can take him':'')+no[0],'Hay un soldado adentro'+(g?'. Cimarrón puede reducirlo':'')+no[1]]}
/** Two heroes went for the same thing, and the other one was faster. */
export const TOO_LATE=['Somebody got there first','Alguien llegó primero'];
function finish(u: Unit,o: Order,T: Target){
 if(o.foe&&!okFoe(o.k,T))return;if(!T){say(TOO_LATE);return}
 if(o.k==='loot'&&T.named==='ros')rosales(u);
 switch(o.k){
  case'tie':knock(T,'tied');fx('thud');break;
  case'bolas':u.ammo.bolas!--;fx('bolas',{x:u.x,y:u.y,tx:T.x,ty:T.y});knock(T,'bolas',LASTS.bolas);break;
  case'grab':u.carry=T.id;T.carried=1;u.low=0;if(T.down==='bolas'||T.down==='sleep')T.dt=Math.max(T.dt,1);break;
  case'arrow':u.ammo.arrow!--;fx('arrow',{x:u.x,y:u.y,tx:T.x,ty:T.y});if(o.obj)byTechnique('arrow',o.obj);else knock(T,'dead');break;
  case'talk':if(T.st==='att'||sim.G.alarm>0){say(['Not now: they are on alert','Ahora no: están en alerta']);break}T.talk=u.id;T.path=[];T.st='patrol';T.srch=null;T.help=null;T.seen=0;fx('talk');break;
  case'drug':u.ammo.drug!--;knock(T,'sleep',LASTS.caña);fx('thud');byTechnique('drug',T.id);break;
  case'heal':u.ammo.heal!--;T.hp=Math.min(rule().hp,T.hp+2);fx('talk');if(T.k==='scout')byTechnique('heal',T.id);break;
  case'keg':u.ammo.keg!--;sim.G.kegs.push(o.long?{x:u.x,y:u.y,t:FUSE.long,long:1}:{x:u.x,y:u.y,t:FUSE.short});fx('fuse');{const[en,es]=word(o.long?FUSE.long:FUSE.short);say(o.long?[`Fuse lit: ${en} seconds. Do not let a guard find it`,`Mecha encendida: ${es} segundos. Que no la encuentre un guardia`]:[`Fuse lit: ${en} seconds`,`Mecha encendida: ${es} segundos`])};break;
  case'smoke':{const no=cannot(u,o,true);if(no){say(no);break}u.ammo.smoke!--;fx('smoke',{x:u.x,y:u.y,tx:o.x,ty:o.y});release(o.x!,o.y!);byTechnique('smoke',{x:o.x!,y:o.y!});break}
  case'sabotage':ruin(o.work!);break;
  case'shot':u.cd=6;fx('shot',{x:u.x,y:u.y,tx:T.x,ty:T.y});knock(T,'dead');noise(u.x,u.y,12);alarm(u.x,u.y);break;
  case'loot':if(o.foe){const src={items:T.loot};takeAll(u,src);T.loot=src.items}else takeAll(u,T);fx('talk');break;
  case'haz':trigger(T);break;
  case'hit':if(u.inv.coin)lose(u,'coin');else if(u.k==='n'&&u.ammo.arrow!>0)u.ammo.arrow!--;else if(u.k==='g'&&u.ammo.bolas!>0)u.ammo.bolas!--;else{say(RSN.ammo);break}fx('coin',{x:u.x,y:u.y,tx:T.x,ty:T.y});trigger(T);break;
  case'peek':T.known=1;say(T.guard?guarded():T.items.length?['Nobody inside, and there is something to take: '+count(T.items),'No hay nadie, y hay algo para agarrar: '+count(T.items)]:['Nobody inside','No hay nadie adentro']);break;
  case'enter':goIn(u,T);break;
  case'feed':if(!u.inv.charque)break;lose(u,'charque');fx('feed',{x:u.x,y:u.y,tx:T.x,ty:T.y});T.st='eat';T.t=LASTS.charque;T.met=0;T.path=[];T.rp=0;{const q=findPath(T.x,T.y,T.x+(T.x-u.x)*.3,T.y+(T.y-u.y)*.3),e=q[q.length-1];T.fx=e?e[0]:T.x;T.fy=e?e[1]:T.y}sim.G.fed=1;say([`The dog is busy eating for ${LASTS.charque} seconds`,`El perro se entretiene comiendo por ${LASTS.charque} segundos`]);break;
  case'coin':if(!u.inv.coin)break;lose(u,'coin');sim.G.thrown=1;fx('coin',{x:u.x,y:u.y,tx:T.x,ty:T.y});noise(T.x,T.y,5.5,1);break;
  case'use':if(T.by?.k==='call')birdCall(u);else if(T.by?.k==='bring')dropBody(u);else doneObj(o.obj!);break}
}
export function explode(k: { x: number; y: number }){fx('boom',{x:k.x,y:k.y});sim.G.boom.push([k.x,k.y]);
 for(const f of sim.G.foes)if(!f.carried&&f.down!=='dead'&&hyp(f.x-k.x,f.y-k.y)<2.4){knock(f,'dead')}
 for(const u of sim.G.units){const d=hyp(u.x-k.x,u.y-k.y);if(d<1.7)hurt(u,4);else if(d<3)hurt(u,2)}
 for(const o of sim.L.objs)if(o.blow&&!sim.G.objs[o.id].done&&hyp(o.x!-k.x,o.y!-k.y)<=o.blow)doneObj(o.id);
 alarm(k.x,k.y)}
