/** One simulation step of a guard. */
import type { Foe, FoeState, Unit } from './types';
import { ROLES } from '../data/roles';
import { adiff, hyp } from '../core/math';
import { alarm, comb, free, noise, rally, suspect } from './alert';
import { hurt } from './harm';
import { say } from './host';
import { inspect } from './houses';
import { findPath, walk } from './path';
import { foeById, fx, rule, unit } from './rules';
import { ruined } from './sabotage';
import { listen } from './song';
import { sim } from './state';
import { findTrack, followTrack } from './tracks';
import { sees, seesUnit } from './vision';

export function updFoe(f: Foe,dt: number){
 f.cd=Math.max(0,f.cd-dt);if(f.mark)f.mark=Math.max(0,f.mark-dt);f.wary=Math.max(0,f.wary-dt);
 if(f.down){if(f.down==='bolas'||f.down==='sleep'||f.down==='out'){f.dt-=dt;if(f.dt<=0&&!f.carried){const acc=f.down==='out'||!!f.role&&!!ROLES[f.role].dazed;f.down=null;if(f.hold<=0){if(acc)suspect(f,f.x,f.y,0,1);else alarm(f.x,f.y)}}}return}
 // after the surrender nobody fights again, whatever he was doing or wherever he comes from
 if(sim.G.yielded){f.st='patrol';f.hold=1e9;f.flee=0;f.met=0;f.shout=0;f.path=[];return}
 if(f.flee!>0){f.flee!-=dt;if(!f.path.length){const a=Math.random()*7;f.path=findPath(f.x,f.y,f.x+Math.cos(a)*4,f.y+Math.sin(a)*4)}walk(f,3,dt);if(f.flee!<=0){f.path=[];f.st='back'}return}
 if(f.hold>0){f.hold-=dt;return}
 // look for intruders
 let tgt: Unit|null=null,bd=99,lvl=0;for(const u of sim.G.units){const v=seesUnit(f,u);if(v){const d=hyp(u.x-f.x,u.y-f.y);if(d<bd){bd=d;tgt=u;lvl=v}}}
 if(tgt){f.met=Math.min(1,f.met+dt*rule().met*(lvl===2?2.6:1)*(f.st==='att'?9:1)*(bd<2?2:1));f.tx=tgt.x;f.ty2=tgt.y;
  if(f.met>=1&&f.st!=='att'){f.st='att';f.talk=null;if(f.tune)delete f.tune;f.shout=1.3;f.aim=.8;f.path=[];fx('spot',{x:f.x,y:f.y,me:1});if(tgt.k==='s'||tgt.k==='z')tgt.blown=20}
  else if(f.st!=='att'&&f.met>.35&&!f.talk&&!f.tune){f.seen=1;f.path=[];f.ang+=adiff(Math.atan2(tgt.y-f.y,tgt.x-f.x),f.ang)*Math.min(1,dt*4);return}}
 else{f.met=Math.max(0,f.met-dt*.5);if(f.seen&&f.st!=='att'&&!f.talk&&!f.tune){f.seen=0;suspect(f,f.tx,f.ty2,1,3)}}
 // look for fallen comrades
 if(f.st!=='att')for(const b of sim.G.foes)if(b!==f&&b.down&&!b.found&&!b.carried&&sim.M.at(Math.floor(b.x),Math.floor(b.y))!=='t'&&sees(f,b.x,b.y,0)){b.found=1;suspect(f,b.x,b.y,1,5);if(b.down!=='dead'){f.help=b.id;f.tm=b.down==='out'?8:2.2}f.shout=b.down==='out'?0:1.6;f.mark=1.6}
 if(f.shout>0){f.shout-=dt;if(f.shout<=0)alarm(f.tx,f.ty2)}
 if(f.talk){const s=unit(f.talk);if(!s||hyp(s.x-f.x,s.y-f.y)>1.9||s.path.length||s.act)f.talk=null;else{f.ang+=adiff(Math.atan2(s.y-f.y,s.x-f.x),f.ang)*Math.min(1,dt*5);return}}
 if(f.tune&&listen(f,dt))return;
 if(f.st==='att'){
  if(tgt){f.tm=4;f.path=[];f.ang+=adiff(Math.atan2(tgt.y-f.y,tgt.x-f.x),f.ang)*Math.min(1,dt*8);
   if(f.cd<=0){f.aim-=dt;if(f.aim<=0){f.cd=3.2;f.aim=.8;if(ruined('arms')&&Math.random()<.5){fx('click',{x:f.x,y:f.y});return}fx('shot',{x:f.x,y:f.y,tx:tgt.x,ty:tgt.y});if(sim.G.shots!=null)sim.G.shots++;noise(f.x,f.y,8);if(Math.random()<(tgt.low?.55:.8)-bd*.03)hurt(tgt,1)}}}
  else{f.rp-=dt;if(f.rp<=0){f.rp=1;f.path=findPath(f.x,f.y,f.tx,f.ty2)}if(walk(f,2.5,dt)||hyp(f.x-f.tx,f.y-f.ty2)<.8){f.tm-=dt*2.4;f.ang+=Math.sin(sim.G.t*2)*dt*2.2;if(f.tm<=0){f.wary=60;comb(f,5);rally(f,f.tx,f.ty2,4)}}}
  return}
 if(f.st==='sus'){if(walk(f,sim.G.alarm>0?2.3:1.8,dt)||hyp(f.x-f.tx,f.y-f.ty2)<.7){f.path=[];f.tm-=dt;const b=f.help&&foeById(f.help);
   if(b&&b.down&&!b.carried&&hyp(b.x-f.x,b.y-f.y)<1.3){f.ang+=adiff(Math.atan2(b.y-f.y,b.x-f.x),f.ang)*Math.min(1,dt*8);if(f.tm<=0){free(b);f.help=null;say(['A guard freed his comrade','Un guardia liberó a su compañero'])}else return}
   else{f.help=null;f.ang+=Math.sin(sim.G.t*2.2)*dt*2.6}
   if(f.tm<=0)comb(f,f.deep)}return}
 if(f.st==='srch'){if(!f.srch?.length){f.srch=null;f.st='back';f.path=[]}else{const[x,y]=f.srch[0];if(!f.at&&!f.path.length){f.path=findPath(f.x,f.y,x,y);if(!f.path.length)f.at=1}
   if(!f.at&&(walk(f,sim.G.alarm>0?2.2:1.75,dt)||hyp(f.x-x,f.y-y)<.5)){f.at=1;f.path=[];f.tm=0}
   if(f.at){f.tm+=dt;f.ang+=dt*(f.tm<.8?2.6:-3.4);if(f.tm>1.9){const b=f.srch[0][2]&&sim.G.bld.find(b=>b.id===f.srch![0][2]);f.srch.shift();f.at=0;if(b){inspect(f,b);if(f.down||(f.st as FoeState)==='att')return}}}return}}
 if(f.st==='trk'){followTrack(f,dt);return}if(findTrack(f))return;
 if(f.esc){const b=foeById(f.esc);if(b&&!b.down&&b.st!=='att'){f.st='patrol';const a=b.ang,x=b.x-Math.cos(a)*1.1-Math.sin(a)*.8*f.slot!,y=b.y-Math.sin(a)*1.1+Math.cos(a)*.8*f.slot!,d=hyp(x-f.x,y-f.y);f.rp-=dt;if(d>1&&f.rp<=0){f.rp=.45;f.path=findPath(f.x,f.y,x,y)}if(f.path.length)walk(f,d>2.4?2.2:b.path.length?1.6:1.3,dt);else f.ang+=adiff(b.ang+f.slot!*(.8+Math.sin(sim.G.t*.7)*.5),f.ang)*Math.min(1,dt*2);return}}
 if(f.named==='man'&&f.st==='patrol'){f.swp=(f.swp??22*rule().gap)-dt;if(f.swp<=0){f.swp=36*rule().gap;for(let q=0;q<40;q++){const x=f.route[0][0]+(Math.random()-.5)*22,y=f.route[0][1]+(Math.random()-.5)*22;if(sim.M.at(Math.floor(x),Math.floor(y))==='t'&&hyp(x-f.x,y-f.y)>4){f.tx=x;f.ty2=y;comb(f,3);say(['Maneco takes his escort to search the grass','Maneco sale con su escolta a revisar los pajonales']);return}}}}
 const wp=f.route[f.ri];if(f.out&&hyp(f.x-wp[0],f.y-wp[1])<1)f.out=0;
 if(f.st==='back'||(!f.path.length&&hyp(f.x-wp[0],f.y-wp[1])>.4)){f.path=findPath(f.x,f.y,wp[0],wp[1]);f.st='patrol';if(!f.path.length){f.ri=(f.ri+1)%f.route.length;f.wait=1;return}const e=f.path[f.path.length-1];if(hyp(e[0]-wp[0],e[1]-wp[1])>.4){wp[0]=e[0];wp[1]=e[1]}}
 if(walk(f,f.wary>0?1.65:1.35,dt)){f.wait-=dt*(f.wary>0?1.8:1);const base=wp[3]??f.ang,a=wp[3]==null?f.ang+dt*.6:base+Math.sin(sim.G.t*.8+f.ri+f.x)*.75;f.ang+=adiff(a,f.ang)*Math.min(1,dt*3);if(f.wait<=0&&f.wary>0&&Math.random()<.45){f.tx=f.x;f.ty2=f.y;f.wait=1;comb(f,1);return}if(f.wait<=0&&f.route.length>1){f.ri=(f.ri+1)%f.route.length;f.wait=f.route[f.ri][2]||1;const n=f.route[f.ri];f.path=findPath(f.x,f.y,n[0],n[1])}}
}
