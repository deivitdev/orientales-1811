/** Accidents: nobody suspects an attack, so no alarm; people are knocked out, not killed. */
import type { Hazard } from './types';
import { hyp } from '../core/math';
import { noise, suspect } from './alert';
import { hurt, knockOut } from './harm';
import { say } from './host';
import { can } from './path';
import { fx } from './rules';
import { sim } from './state';

// The King's horses jump out of the pen at San José and turn east. Only the original level data, which has no `herd`, comes here: kept so that
// the recorded runs can be checked. Every mission in src/data says where its herd goes
const kings=(q: number,t: number): [x: number,y: number,running: boolean]=>{let x=21+q%3*1.5,y=22+(q%2)*1.8;const d=t*4.5-q*.7;if(d>0){const a=Math.min(d,4);y-=a;x+=(22.5-x)*Math.min(1,a/2);if(d>4)x+=d-4}return[x,y,d>0]};
/** Where horse q is, t seconds after the herd was let loose; whether it runs, and where to. */
export function horseAt(q: number,t: number): [x: number,y: number,running: boolean,angle?: number]{const h=sim.L.herd;if(!h)return kings(q,t);
 const ox=(q%3-1)*1.15,oy=((q*2)%3-1)*.85;let x=h.at[0]+ox,y=h.at[1]+oy,left=t*h.v-q*.8,ang=0;if(left<=0)return[x,y,false];
 for(const[k,[a,b]]of h.way.entries()){const last=k===h.way.length-1&&h.stay,s=last?1:.3,tx=a+ox*s,ty=b+oy*s,d=hyp(tx-x,ty-y);ang=Math.atan2(ty-y,tx-x);if(left<d)return[x+(tx-x)*left/d,y+(ty-y)*left/d,true,ang];left-=d;x=tx;y=ty}
 return h.stay?[x,y,false,ang]:[1e3,1e3,true,ang]}
export function trigger(h: Hazard){if(h.ty==='cart'){h.roll=1;fx('roll',{x:h.x,y:h.y});return}h.done=1;
 if(h.ty==='wood'){fx('crash',{x:h.x,y:h.y});for(const f of sim.G.foes)if(!f.carried&&hyp(f.x-h.x,f.y-h.y)<2)knockOut(f);noise(h.x,h.y,6,1)}
 if(h.ty==='wasps'){fx('buzz',{x:h.x,y:h.y});sim.G.swarm={x:h.x,y:h.y,t:12};for(const f of sim.G.foes)if(!f.down&&hyp(f.x-h.x,f.y-h.y)<3.6){f.flee=11;f.path=[];f.talk=null;if(f.tune)delete f.tune;f.srch=null;f.met=0;f.st='patrol';f.shout=0}for(const u of sim.G.units)if(!u.npc&&!u.gone&&hyp(u.x-h.x,u.y-h.y)<2)hurt(u,1);say(['The wasps are loose: the guards run blind','Se soltaron las avispas: los guardias corren sin ver'])}
 if(h.ty==='torch'){h.burn=20;fx('fuse');sim.G.foes.filter(f=>!f.down&&!f.talk&&!f.help&&f.st!=='att'&&hyp(f.x-h.x,f.y-h.y)<12).sort((a,b)=>hyp(a.x-h.x,a.y-h.y)-hyp(b.x-h.x,b.y-h.y)).slice(0,5).forEach((f,q)=>{const a=q*1.26;suspect(f,h.tx+Math.cos(a)*1.9,h.ty2+Math.sin(a)*1.9,0,1);f.tm=9});say(['A tent is on fire: the guards run to put it out','Se prende fuego una carpa: los guardias corren a apagarla'])}}
export function hazards(dt: number){for(const h of sim.G.haz){if(h.burn>0)h.burn=Math.max(0,h.burn-dt);if(!h.roll||h.done)continue;h.v=Math.min(7,h.v+5*dt);const d=hyp(h.tx-h.x,h.ty2-h.y),st=h.v*dt;if(d>st){h.x+=(h.tx-h.x)/d*st;h.y+=(h.ty2-h.y)/d*st}
   for(const f of sim.G.foes)if(!f.down&&hyp(f.x-h.x,f.y-h.y)<1.05)knockOut(f);for(const u of sim.G.units)if(!u.npc&&!u.gone&&!h.hit.includes(u.id)&&h.v>2.5&&hyp(u.x-h.x,u.y-h.y)<.8){h.hit.push(u.id);hurt(u,1)}
   if(d<=st||!can(Math.floor(h.x),Math.floor(h.y))){h.done=1;h.roll=0;fx('crash',{x:h.x,y:h.y});noise(h.x,h.y,8,1)}}
 if(sim.G.swarm&&(sim.G.swarm.t-=dt)<=0)sim.G.swarm=null;
 if(sim.G.herd!=null&&!sim.L.herd?.stay){const t=sim.G.t-sim.G.herd;if(t<(sim.L.herd?60:9))for(let q=0;q<(sim.L.herd?.n??5);q++){const[x,y,go]=horseAt(q,t);if(go)for(const f of sim.G.foes)if(!f.down&&!f.carried&&hyp(f.x-x,f.y-y)<.95)knockOut(f)}}}
