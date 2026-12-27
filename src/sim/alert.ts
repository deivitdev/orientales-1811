/** How guards react: noises, suspicion, searches and the alarm. */
import type { Foe } from './types';
import { hyp } from '../core/math';
import { say } from './host';
import { NOSEE, can, findPath } from './path';
import { bossUp, fx, isBoss } from './rules';
import { mkFoe } from './spawn';
import { ruined } from './sabotage';
import { sim } from './state';

export function noise(x: number,y: number,r: number,deep=3){for(const f of sim.G.foes)if(!f.down&&f.st!=='att'&&!f.talk&&!f.tune&&!f.help&&!(isBoss(f)&&deep<2)&&hyp(f.x-x,f.y-y)<r)suspect(f,x,y,0,deep)}
// Something is odd at (x,y): go there, then comb the area. A lead guard calls up to two others.
export function suspect(f: Foe,x: number,y: number,lead=1,deep=3){if(sim.G.yielded)return;if(f.tune)delete f.tune;f.st='sus';f.tx=x;f.ty2=y;f.tm=1.5;f.path=findPath(f.x,f.y,x,y);f.mark=1.2;f.wary=50;f.srch=null;f.at=0;f.help=null;f.deep=deep;f.seen=0;if(lead)rally(f,x,y,deep)}
export function rally(f: Foe,x: number,y: number,deep: number){const near=sim.G.foes.filter(o=>o!==f&&!o.down&&!o.talk&&!o.tune&&o.hold<=0&&o.st==='patrol'&&hyp(o.x-f.x,o.y-f.y)<9).sort((a,b)=>hyp(a.x-x,a.y-y)-hyp(b.x-x,b.y-y)).slice(0,2);near.forEach((o,q)=>{const a=Math.atan2(o.y-y,o.x-x)+(q?1:-1)*.6;suspect(o,x+Math.cos(a)*2.4,y+Math.sin(a)*2.4,0,Math.max(2,deep-1))});if(near.length)say(['The guards are calling each other to search','Los guardias se llaman entre ellos para revisar'])}
// Search plan: hiding places first (tall grass, corners), spread out, never one a comrade already took
export function comb(f: Foe,n: number){const cx=f.tx,cy=f.ty2,taken=sim.G.foes.flatMap(o=>o!==f&&o.srch||[]),c: [number,number,number][]=[];for(let j=Math.floor(cy-6);j<=cy+6;j++)for(let i=Math.floor(cx-6);i<=cx+6;i++){const d=hyp(i+.5-cx,j+.5-cy);if(d>6.2||d<1||!can(i,j))continue;let w=sim.M.at(i,j)==='t'?3:.5;if(w<1)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(NOSEE.has(sim.M.at(i+a,j+b))){w=1.5;break}c.push([i+.5,j+.5,w*(.3+Math.random())])}
 c.sort((a,b)=>b[2]-a[2]);const out: [number,number,string?][]=[];for(const p of c){if(out.length>=n)break;if([...out,...taken].every(q=>hyp(q[0]-p[0],q[1]-p[1])>2.4))out.push([p[0],p[1]])}
 if(n>2){const b=sim.G.bld.filter(b=>hyp(b.x-cx,b.y-cy)<6&&!taken.some(q=>q[2]===b.id)).sort((a,b)=>hyp(a.x-cx,a.y-cy)-hyp(b.x-cx,b.y-cy))[0];if(b&&Math.random()<.45)out[out.length-1]=[b.x,b.y,b.id]}
 let px=f.x,py=f.y;f.srch=[];while(out.length){out.sort((a,b)=>hyp(a[0]-px,a[1]-py)-hyp(b[0]-px,b[1]-py));const q=out.shift()!;f.srch.push(q);[px,py]=q}f.st='srch';f.path=[];f.at=0;f.tm=0}
export function free(b: Foe){b.down=null;b.dt=0;b.dtm=0;b.found=0;b.hold=0;suspect(b,b.x,b.y,0,4)}
// a post left empty for too long is noticed by the nearest guard
export function rollCall(dt: number){if(sim.G.yielded)return;for(const f of sim.G.foes){if(!f.down||f.missed)continue;f.dtm+=dt;if(f.dtm<45||f.found)continue;f.missed=1;const[x,y]=f.route[0],o=sim.G.foes.filter(o=>!o.down&&!o.talk&&!o.tune&&o.st==='patrol'&&hyp(o.x-x,o.y-y)<13).sort((a,b)=>hyp(a.x-x,a.y-y)-hyp(b.x-x,b.y-y))[0];if(o){suspect(o,x,y,0,3);say(['A guard noticed that a comrade is missing','Un guardia notó que falta un compañero'])}}}
export function alarm(x: number,y: number){if(sim.G.yielded)return;if(sim.G.alarm<=0){sim.G.alarms++;fx('bell');const h=sim.L.help,cut=h&&sim.G.objs[h.until]!.done,boss=bossUp(),mute=ruined('alarm'),come=mute?false:h?!cut&&(boss||!sim.L.boss):boss;say(mute?['Alarm! But the alarm barrel is ruined: nobody comes to help','¡Alarma! Pero el barril de alarma no prende: nadie viene a ayudar']:h&&(cut||come)?(cut?h.cut:h.come):boss?['Alarm! Reinforcements are coming','¡Alarma! Vienen refuerzos']:['Alarm! Without their commander, nobody sends help','¡Alarma! Sin su jefe, nadie manda refuerzos'],1);
  if(come&&sim.G.waves<2){sim.G.waves++;for(let q=0;q<(boss?.named==='gay'?3:2);q++){const b=sim.L.barr,f=mkFoe('w'+sim.G.waves+q,'s',[[b[0]+q%2,b[1]+(q>>1),3],[x,y,4]]);sim.G.foes.push(f)}}}
 sim.G.alarm=30;
 // the closest three rush to the spot, the rest close in on different sides
 sim.G.foes.filter(f=>!f.down&&f.st!=='att'&&!f.help&&hyp(f.x-x,f.y-y)<16).sort((a,b)=>hyp(a.x-x,a.y-y)-hyp(b.x-x,b.y-y)).forEach((f,q)=>{const a=q*2.4,d=q<3?0:4.5;suspect(f,x+Math.cos(a)*d,y+Math.sin(a)*d,0,5)})}
