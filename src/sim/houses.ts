/** Going into houses, hiding guards there and searching them. */
import type { HeroId } from '../data/skills';
import type { Foe, House, Unit } from './types';
import { hyp } from '../core/math';
import { HERO } from '../data/skills';
import { free } from './alert';
import { knock } from './harm';
import { reserved, spoken, wanted } from './goals';
import { host, say } from './host';
import { takeAll } from './inventory';
import { foeById, fx, heroesIn, storedIn } from './rules';
import { mkFoe } from './spawn';
import { sim } from './state';

export function leave(u: Unit){const b=sim.G.bld.find(b=>b.id===u.in);u.in=null;u.gone=0;if(b){u.x=b.x;u.y=b.y}u.path=[];u.ord=null;u.act=null;host.forget(u.id)}
export function goIn(u: Unit,b: House){const w=u.carry&&wanted(foeById(u.carry)!);if(w&&hyp(b.x-w.x!,b.y-w.y!)>w.by.r){say(w.why!);return}
 if(u.carry){const f=foeById(u.carry)!;u.carry=null;f.stored=b.id;f.carried=1;f.x=b.x;f.y=b.y;const src={items:f.loot};takeAll(u,src);f.loot=src.items;say(['The guard is hidden inside','El guardia quedó escondido adentro'])}
 if(b.guard&&u.k==='s'&&spoken(u,'drug')){b.known=1;say(['There is a soldier inside, and the last caña is needed elsewhere: better not go in','Hay un soldado adentro, y la última caña hace falta en otro lado: mejor no entrar']);return}
 if(b.guard){const drug=u.k==='s'&&u.ammo.drug!>reserved('drug');if(u.k==='g'||drug){if(drug)u.ammo.drug!--;b.guard=0;const f=mkFoe('i'+b.id,'s',[[b.x,b.y,2]]);knock(f,'tied');f.carried=1;f.stored=b.id;f.missed=1;sim.G.foes.push(f);const src={items:f.loot};takeAll(u,src);f.loot=src.items;fx('thud');say([HERO[u.k as HeroId].n+' dealt with the soldier inside',HERO[u.k as HeroId].n+' redujo al soldado que estaba adentro'])}
  else{b.guard=0;b.known=1;const f=mkFoe('i'+b.id,'s',[[b.x,b.y,2],[b.x+2,b.y+1.5,3]]);f.st='att';f.met=1;f.shout=1.3;f.aim=.9;f.tx=u.x;f.ty2=u.y;if(u.k==='s')u.blown=20;sim.G.foes.push(f);fx('spot',{x:b.x,y:b.y});say(['There was a soldier inside!','¡Había un soldado adentro!'],1);return}}
 b.known=1;u.in=b.id;u.gone=1;u.low=0;u.path=[];u.x=b.x;u.y=b.y;fx('talk');if(b.items.length)takeAll(u,b)}
// a searching guard opens the door
export function inspect(f: Foe,b: House){const H=heroesIn(b),S=storedIn(b);if(H.length){const alone=!sim.G.foes.some(o=>o!==f&&!o.down&&hyp(o.x-b.x,o.y-b.y)<3.5);if(alone&&!wanted(f)&&!f.role&&H.some(u=>u.k==='g')){knock(f,'tied');f.carried=1;f.stored=b.id;f.x=b.x;f.y=b.y;fx('thud');say(['Cimarrón ambushed the guard who opened the door','Cimarrón emboscó al guardia que abrió la puerta']);return}
  H.forEach((u,q)=>{leave(u);u.x+=q*.4;if(u.k==='s')u.blown=20});f.st='att';f.met=1;f.shout=1.3;f.aim=.8;f.tx=H[0].x;f.ty2=H[0].y;f.srch=null;fx('spot',{x:f.x,y:f.y});say(['They searched the house and found you!','¡Revisaron la casa y te encontraron!'],1);return}
 if(S.length){S.forEach((o,q)=>{o.carried=0;o.stored=null;o.x=b.x+q*.5;o.y=b.y;if(o.down!=='dead')free(o)});f.shout=.6;f.tx=b.x;f.ty2=b.y;say(['They found the guards you hid','Encontraron a los guardias que escondiste'],1)}}
