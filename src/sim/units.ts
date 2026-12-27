/** One simulation step of a hero or a cart, and what each finished action does. */
import type { AbilityId, HeroId } from '../data/skills';
import type { Target } from './rules';
import type { Order, Unit } from './types';
import { tr } from '../core/i18n';
import { adiff, hyp } from '../core/math';
import { ABI, HERO, RSN, SPEED } from '../data/skills';
import { alarm, noise } from './alert';
import { hurt, knock } from './harm';
import { trigger } from './hazards';
import { host, say } from './host';
import { goIn } from './houses';
import { count, lose, showRoutes, takeAll } from './inventory';
import { order } from './orders';
import { findPath, los, tileOf, walk } from './path';
import { foeById, fx, okFoe, rule, syncing, tgtOf } from './rules';
import { sim } from './state';

export function updUnit(u: Unit,dt: number){
 if(u.hp<=0)return;if(u.queue?.length&&!u.ord&&!u.act&&!u.path.length)order(u,u.queue.shift()!,1);if(u.gone)return;u.cd=Math.max(0,u.cd-dt);u.blown=Math.max(0,u.blown-dt);u.fast=Math.max(0,u.fast-dt);if(u.disg>0&&(u.disg=Math.max(0,u.disg-dt))===0)say([HERO[u.k as HeroId].n+' takes the uniform off',HERO[u.k as HeroId].n+' se saca el uniforme']);
 if(u.npc){if(u.go){if(walk(u,1.05,dt)){u.gone=1}}return}
 if(u.act){const a=u.act;a.t-=dt;const T=tgtOf(a.o);if(T&&T!==u&&T.x!=null)u.ang+=adiff(Math.atan2(T.y-u.y,T.x-u.x),u.ang)*Math.min(1,dt*10);if(a.o.k==='use'){sim.G.objs[a.o.obj!].p=1-a.t/a.d}if(a.t<=0){u.act=null;u.ord=null;finish(u,a.o,T)}return}
 if(u.ord){const o=u.ord,T=tgtOf(o),A=ABI[o.k as AbilityId],r=o.k==='use'?1.45:A.r;
  if(!T||(o.foe&&!okFoe(o.k,T))){u.ord=null;u.path=[];return}
  if(hyp(T.x-u.x,T.y-u.y)<=r&&(o.k==='use'||los(u.x,u.y,T.x,T.y))){u.path=[];if((o.k==='tie'||o.k==='drug')&&!T.down&&T.st==='att'){u.ord=null;say(['He saw you! Get out of sight or use the bolas','¡Te vio! Escondete o usá las boleadoras']);return}if(o.sync){u.rdy=1;if(!syncing().every(v=>v.rdy)){u.ang+=adiff(Math.atan2(T.y-u.y,T.x-u.x),u.ang)*Math.min(1,dt*8);return}o.sync=0}const d=o.dur||(o.k==='use'?T.t:A.d);u.act={k:o.k,o,t:d,d};if(o.k==='tie'||o.k==='drug'){T.hold=d+.2;if(T.st!=='att')T.met=0}return}
  u.rdy=0;u.rp!-=dt;if(u.rp!<=0){u.rp=.35;u.path=findPath(u.x,u.y,T.x,T.y,u.k==='n');const e=u.path[u.path.length-1]||[u.x,u.y];if(!o.foe&&!o.unit&&hyp(e[0]-T.x,e[1]-T.y)>r+.1){u.ord=null;say(['No way to get there','No hay cómo llegar'])}}}
 const sw=tileOf(u)==='~',v=u.carry?1.5:u.low?SPEED.low:u.run?SPEED.run:SPEED.walk;
 if(u.path.length){walk(u,(sw?1.5:v)*(u.fast>0?1.3:1),dt);if(u.run&&!u.low&&!u.carry){u.step-=dt;if(u.step<=0){u.step=.45;noise(u.x,u.y,2.8);fx('step',{x:u.x,y:u.y})}}}
 if(u.carry){const b=foeById(u.carry)!;b.x=u.x;b.y=u.y}
}
export function dropBody(u: Unit){const b=foeById(u.carry);u.carry=null;if(b){b.carried=0;b.x=u.x;b.y=u.y;b.found=0}}
function finish(u: Unit,o: Order,T: Target){
 if(o.foe&&!okFoe(o.k,T))return;
 if(o.k==='loot'&&T.named==='ros'){showRoutes(90);sim.G.bld.forEach(b=>b.known=1);fx('gain',{x:u.x,y:u.y,text:tr(['Rosales\' news','Los datos de Rosales']),c:'#ffe9a0',q:3})}
 switch(o.k){
  case'tie':knock(T,'tied');fx('thud');break;
  case'bolas':u.ammo.bolas!--;fx('bolas',{x:u.x,y:u.y,tx:T.x,ty:T.y});knock(T,'bolas',16);break;
  case'grab':u.carry=T.id;T.carried=1;u.low=0;if(T.down==='bolas'||T.down==='sleep')T.dt=Math.max(T.dt,1);break;
  case'arrow':u.ammo.arrow!--;fx('arrow',{x:u.x,y:u.y,tx:T.x,ty:T.y});knock(T,'dead');break;
  case'talk':if(T.st==='att'||sim.G.alarm>0){say(['Not now: they are on alert','Ahora no: están en alerta']);break}T.talk=u.id;T.path=[];T.st='patrol';T.srch=null;T.help=null;T.seen=0;fx('talk');break;
  case'drug':u.ammo.drug!--;knock(T,'sleep',40);fx('thud');break;
  case'heal':u.ammo.heal!--;T.hp=Math.min(rule().hp,T.hp+2);fx('talk');break;
  case'keg':u.ammo.keg!--;sim.G.kegs.push({x:u.x,y:u.y,t:6});fx('fuse');say(['Fuse lit: six seconds','Mecha encendida: seis segundos']);break;
  case'shot':u.cd=6;fx('shot',{x:u.x,y:u.y,tx:T.x,ty:T.y});knock(T,'dead');noise(u.x,u.y,12);alarm(u.x,u.y);break;
  case'loot':if(o.foe){const src={items:T.loot};takeAll(u,src);T.loot=src.items}else takeAll(u,T);fx('talk');break;
  case'haz':trigger(T);break;
  case'hit':if(u.inv.coin)lose(u,'coin');else if(u.k==='n'&&u.ammo.arrow!>0)u.ammo.arrow!--;else if(u.k==='g'&&u.ammo.bolas!>0)u.ammo.bolas!--;else{say(RSN.ammo);break}fx('coin',{x:u.x,y:u.y,tx:T.x,ty:T.y});trigger(T);break;
  case'peek':T.known=1;say(T.guard?['There is a soldier inside. Cimarrón can take him; so can Soledad with drugged caña','Hay un soldado adentro. Cimarrón puede reducirlo; Soledad también, con caña']:T.items.length?['Nobody inside, and there is something to take: '+count(T.items),'No hay nadie, y hay algo para agarrar: '+count(T.items)]:['Nobody inside','No hay nadie adentro']);break;
  case'enter':goIn(u,T);break;
  case'feed':if(!u.inv.charque)break;lose(u,'charque');fx('feed',{x:u.x,y:u.y,tx:T.x,ty:T.y});T.st='eat';T.t=30;T.met=0;T.path=[];T.rp=0;{const q=findPath(T.x,T.y,T.x+(T.x-u.x)*.3,T.y+(T.y-u.y)*.3),e=q[q.length-1];T.fx=e?e[0]:T.x;T.fy=e?e[1]:T.y}sim.G.fed=1;say(['The dog is busy eating for 30 seconds','El perro se entretiene comiendo por 30 segundos']);break;
  case'coin':if(!u.inv.coin)break;lose(u,'coin');sim.G.thrown=1;fx('coin',{x:u.x,y:u.y,tx:T.x,ty:T.y});noise(T.x,T.y,5.5,1);break;
  case'use':doneObj(o.obj!);break}
}
function doneObj(id: string){const s=sim.G.objs[id];if(s.done)return;if(id==='carts'){if(s.go)return;s.go=1;sim.G.units.filter(c=>c.npc).forEach((c,q)=>{c.go=1;c.path=findPath(c.x,c.y,sim.L.dock![0]+.5,sim.L.dock![1]+.5+q*.6)});say(['The carts are moving. Keep the road clear!','Las carretas avanzan. ¡Mantené libre el camino!']);fx('ok');return}
 s.done=1;s.p=0;fx('ok');
 if(id==='free'){sim.G.units.push({id:'m',k:'m',x:30.5,y:11.4,ang:0,hp:rule().hp,low:0,run:0,path:[],ord:null,act:null,ph:0,ammo:{},cd:0,blown:0,carry:null,step:0,inv:{},fast:0,disg:0});say(['The messenger joins you','El chasque se suma al grupo'])}
 else if(id==='corral'){noise(22.5,18,11);say(['The herd is loose! Guards are running to the corral','¡La caballada está suelta! Los guardias corren al corral']);sim.G.herd=sim.G.t}
 else say([tr(['Done: ','Listo: '])+tr(sim.L.objs.find(o=>o.id===id)!.n),'Listo: '+sim.L.objs.find(o=>o.id===id)!.n[1]]);
 host.groundChanged()}
export function explode(k: { x: number; y: number }){fx('boom',{x:k.x,y:k.y});sim.G.boom.push([k.x,k.y]);
 for(const f of sim.G.foes)if(!f.carried&&f.down!=='dead'&&hyp(f.x-k.x,f.y-k.y)<2.4){knock(f,'dead')}
 for(const u of sim.G.units){const d=hyp(u.x-k.x,u.y-k.y);if(d<1.7)hurt(u,4);else if(d<3)hurt(u,2)}
 for(const o of sim.L.objs)if(o.blow&&!sim.G.objs[o.id].done&&hyp(o.x!-k.x,o.y!-k.y)<=o.blow)doneObj(o.id);
 alarm(k.x,k.y)}
