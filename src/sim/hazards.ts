/** Accidents: nobody suspects an attack, so no alarm; people are knocked out, not killed. */
import type { Hazard } from './types';
import { hyp } from '../core/math';
import { noise, suspect } from './alert';
import { hurt, knockOut } from './harm';
import { say } from './host';
import { can } from './path';
import { fx } from './rules';
import { sim } from './state';

export const horseAt=(q: number,t: number): [x: number,y: number,running: boolean]=>{let x=21+q%3*1.5,y=22+(q%2)*1.8;const d=t*4.5-q*.7;if(d>0){const a=Math.min(d,4);y-=a;x+=(22.5-x)*Math.min(1,a/2);if(d>4)x+=d-4}return[x,y,d>0]};
export function trigger(h: Hazard){if(h.ty==='cart'){h.roll=1;fx('roll',{x:h.x,y:h.y});return}h.done=1;
 if(h.ty==='wood'){fx('crash',{x:h.x,y:h.y});for(const f of sim.G.foes)if(!f.carried&&hyp(f.x-h.x,f.y-h.y)<2)knockOut(f);noise(h.x,h.y,6,1)}
 if(h.ty==='wasps'){fx('buzz',{x:h.x,y:h.y});sim.G.swarm={x:h.x,y:h.y,t:12};for(const f of sim.G.foes)if(!f.down&&hyp(f.x-h.x,f.y-h.y)<3.6){f.flee=11;f.path=[];f.talk=null;f.srch=null;f.met=0;f.st='patrol';f.shout=0}for(const u of sim.G.units)if(!u.npc&&!u.gone&&hyp(u.x-h.x,u.y-h.y)<2)hurt(u,1);say(['The wasps are loose: the guards run blind','Se soltaron las avispas: los guardias corren sin ver'])}
 if(h.ty==='torch'){h.burn=20;fx('fuse');sim.G.foes.filter(f=>!f.down&&!f.talk&&!f.help&&f.st!=='att'&&hyp(f.x-h.x,f.y-h.y)<12).sort((a,b)=>hyp(a.x-h.x,a.y-h.y)-hyp(b.x-h.x,b.y-h.y)).slice(0,5).forEach((f,q)=>{const a=q*1.26;suspect(f,h.tx+Math.cos(a)*1.9,h.ty2+Math.sin(a)*1.9,0,1);f.tm=9});say(['A tent is on fire: the guards run to put it out','Se prende fuego una carpa: los guardias corren a apagarla'])}}
export function hazards(dt: number){for(const h of sim.G.haz){if(h.burn>0)h.burn=Math.max(0,h.burn-dt);if(!h.roll||h.done)continue;h.v=Math.min(7,h.v+5*dt);const d=hyp(h.tx-h.x,h.ty2-h.y),st=h.v*dt;if(d>st){h.x+=(h.tx-h.x)/d*st;h.y+=(h.ty2-h.y)/d*st}
   for(const f of sim.G.foes)if(!f.down&&hyp(f.x-h.x,f.y-h.y)<1.05)knockOut(f);for(const u of sim.G.units)if(!u.npc&&!u.gone&&!h.hit.includes(u.id)&&h.v>2.5&&hyp(u.x-h.x,u.y-h.y)<.8){h.hit.push(u.id);hurt(u,1)}
   if(d<=st||!can(Math.floor(h.x),Math.floor(h.y))){h.done=1;h.roll=0;fx('crash',{x:h.x,y:h.y});noise(h.x,h.y,8,1)}}
 if(sim.G.swarm&&(sim.G.swarm.t-=dt)<=0)sim.G.swarm=null;
 if(sim.G.objs.corral?.done&&sim.G.herd!=null){const t=sim.G.t-sim.G.herd;if(t<9)for(let q=0;q<5;q++){const[x,y,go]=horseAt(q,t);if(go)for(const f of sim.G.foes)if(!f.down&&!f.carried&&hyp(f.x-x,f.y-y)<.95)knockOut(f)}}}
