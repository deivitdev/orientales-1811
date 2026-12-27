/** Animation: one record per person, kept outside the game state so it never affects the simulation. */
import { hyp } from '../core/math';
import { wind } from './wind';
import { tileOf } from '../sim/path';
import { P } from '../sim/projection';
import { tgtOf } from '../sim/rules';
import { session, sim } from '../sim/state';

/** Where each person and dog was before the last simulation step, as [x, y, angle] by id. The loop draws in between. */
export const PREV=new Map();
/** The pose of each person by id: how far each movement has got, and what it needs to go on smoothly. */
export const AN=new Map();
export const newAnim=(o={})=>({sp:0,ph:Math.random(),mv:0,run:0,low:0,kneel:0,aim:0,load:0,port:0,carry:0,work:0,talk:0,keg:0,bow:0,spin:0,grip:0,held:0,play:0,wet:0,dn:0,hurt:0,kick:0,hop:0,sw:0,sv:0,seed:Math.random()*9,how:null,...o});
export function animate(e,dt: number,foe?: boolean|number){let a=AN.get(e.id);if(!a){a=newAnim({hp:e.hp,cd:e.cd,dn:e.down?1:0,low:e.low?1:0,how:e.down});AN.set(e.id,a)}
 const p=P(e.x,e.y),d=a.p?hyp(p[0]-a.p[0],p[1]-a.p[1]):0;a.p=p;const raw=dt>0&&d<60?d/dt:0;a.sp+=(raw-a.sp)*Math.min(1,dt*14);if(a.sp<1)a.sp=0;
 a.ph=(a.ph+(d<60?d:0)/(e.low?21:20+a.sp*.2))%1;
 const to=(k,t,v=11)=>{a[k]+=((t?+t:0)-a[k])*Math.min(1,dt*v)},act=e.act&&!e.path.length?e.act.k:null,tg=e.act&&tgtOf(e.act.o),still2=a.sp<8;
 to('mv',Math.min(1,a.sp/34),12);to('run',a.sp>104||foe&&a.sp>78,8);to('low',e.low&&tileOf(e)!=='~',9);to('wet',!foe&&tileOf(e)==='~',9);to('carry',!!e.carry,8);
 const grapple=act==='tie'&&tg&&!tg.down;to('grip',grapple,14);to('kneel',act&&['use','keg','heal','grab','loot','sabotage'].includes(act)||act==='tie'&&!grapple,12);to('work',act&&['use','keg','heal','grab','tie','drug','loot','haz','sabotage'].includes(act)&&!grapple,12);
 to('keg',e.ord?.k==='keg'&&!act,8);to('spin',act==='bolas'||e.ord?.k==='bolas'||session.mode==='bolas'&&session.sel[0]===e.id&&still2,10);to('play',e.song>0,7);to('bow',act==='arrow'||act==='smoke'?1:e.ord?.k==='arrow'||e.ord?.k==='smoke'?.35:0,act==='arrow'||act==='smoke'?7:20);
 a.item=act;a.prog=e.act?1-e.act.t/e.act.d:0;
 if(foe){const att=e.st==='att'&&!e.down,ready=att&&still2;to('aim',ready&&(e.cd<=1||e.cd>2.75),10);to('load',ready&&e.cd>1&&e.cd<=2.75&&e.ty==='s',9);to('port',!e.down&&(e.st==='sus'||e.st==='srch'||e.st==='trk'||e.mark>0||att&&!still2),8);to('talk',!!e.talk,6);{const h=e.help&&e.st==='sus'&&still2&&!e.path.length;to('kneel',h,10);to('work',h,10)}to('held',e.hold>0&&!e.down,14);
  if((e.st==='att'||e.mark>1)&&!a.al){a.hop=1;a.al=1}if(e.st==='patrol')a.al=0;
  if(e.down){a.how=e.down;a.dn=Math.min(1,a.dn+dt/.5)}else a.dn=Math.max(0,a.dn-dt/.55)}
 else{to('aim',act==='shot'||e.cd>5.4,12);to('talk',act==='coin'||act==='hit'||sim.G.foes.some(f=>f.talk===e.id),act==='coin'?14:6);if(e.hp<a.hp)a.hurt=1;if(e.hp<=0){a.how='dead';a.dn=Math.min(1,a.dn+dt/.5)}else a.dn=0}
 if(e.cd>a.cd+1)a.kick=1;a.cd=e.cd;a.hp=e.hp;a.hurt=Math.max(0,a.hurt-dt*2.6);a.kick=Math.max(0,a.kick-dt*4);a.hop=Math.max(0,a.hop-dt*3.4);
 // cloth trails behind on a damped spring
 a.sv+=((-Math.min(1,a.sp/110)+wind(e.x,e.y)*.06-a.sw)*130-a.sv*10)*Math.min(.03,dt);a.sw+=a.sv*Math.min(.03,dt);return a}
