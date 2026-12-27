/** Smoke, embers, dust and splashes. */
import { still } from '../core/dom';
import { beaconLit, wrecks } from './scenes';
import { view } from './state';
import { wind } from './wind';
import { tileOf } from '../sim/path';
import { P } from '../sim/projection';
import { session, sim } from '../sim/state';

export function emit(dt,on){if(still.matches||!view.quality)return;const go=rate=>Math.random()<rate*dt,night=!!sim.L.night,sm=night?'#8a93b0':'#e2ddd2';
 for(const s of sim.M.st){if(!'fire beacon ranch'.includes(s.k))continue;const p=P((s.x0+s.x1)/2,(s.y0+s.y1)/2);if(!on(p[0],p[1]))continue;const big=s.k==='beacon';if(big&&!beaconLit())continue;
  if(s.k==='ranch'){if(go(7))view.parts.push({x:p[0]+14,y:p[1]-s.hh-(s.y1-s.y0)*11,vx:10+wind(s.x0,s.y0)*9,vy:-17,l:3.4,r:3,gr:4.5,c:sm,a:.1});continue}
  if(go(big?16:11))view.parts.push({x:p[0],y:p[1]-(big?48:18),vx:9+wind(s.x0,s.y0)*10,vy:-24,l:big?4:2.6,r:3,gr:big?9:5,c:big?'#6a5d58':sm,a:big?.2:.1});
  if(go(big?14:7))view.parts.push({x:p[0]+Math.random()*12-6,y:p[1]-(big?40:10),vx:Math.random()*22-6,vy:-34-Math.random()*26,l:.8+Math.random()*.7,r:1.3,gr:-.6,c:'#ffb347'})}
 for(const[x,y]of wrecks()){const p=P(x,y);if(!on(p[0],p[1]))continue;if(go(16))view.parts.push({x:p[0]+Math.random()*44-22,y:p[1]-40,vx:10+wind(x,y)*8,vy:-26,l:3.4,r:6,gr:10,c:'#4a403c',a:.3});if(go(12))view.parts.push({x:p[0]+Math.random()*44-22,y:p[1]-22,vx:Math.random()*20-8,vy:-32,l:1,r:1.4,gr:-.6,c:'#ffb347'})}
 if(session.paused||session.planning||sim.G.over)return;
 for(const e of[...sim.G.units,...sim.G.foes] as any[]){if(e.gone||e.down||!e.path.length||e.hold>0||e.act)continue;const t=tileOf(e),p=P(e.x,e.y);if(!on(p[0],p[1]))continue;
  if(t==='='||t==='~'){if(go(6))view.parts.push({ring:1,x:p[0],y:p[1],l:.9,L:.9});if(go(9))view.parts.push({x:p[0]+Math.random()*10-5,y:p[1]-2,vx:Math.random()*30-15,vy:-20,l:.3,r:1.2,gr:0,c:'#eaf5ee'})}
  else if((e.run&&!e.low)||e.npc||e.st==='att'||t===','&&Math.random()<.25){if(go(e.npc?12:9))view.parts.push({x:p[0]+Math.random()*(e.npc?40:8)-(e.npc?20:4),y:p[1],vx:Math.random()*10-5,vy:-6,l:.8,r:2,gr:8,c:'#cdb48a',a:.32})}
  else if(t==='t'&&go(4))view.parts.push({x:p[0],y:p[1]-14,vx:Math.random()*30-10,vy:-10,l:.7,r:1,gr:0,c:'#d8c878'})}
 for(const h of sim.G.haz){if(h.roll&&go(26)){const p=P(h.x,h.y);view.parts.push({x:p[0],y:p[1],vx:Math.random()*16-8,vy:-8,l:1,r:4,gr:12,c:'#cdb48a',a:.35})}if(h.burn>0&&go(14)){const p=P(h.tx,h.ty2);view.parts.push({x:p[0]+Math.random()*30-15,y:p[1]-44,vx:12,vy:-30,l:3,r:6,gr:10,c:'#4a403c',a:.34})}}
 if(sim.G.herd!=null)for(const h of view.herd)if(h.go&&go(12))view.parts.push({x:h.p[0],y:h.p[1],vx:Math.random()*14-7,vy:-8,l:1,r:3,gr:12,c:'#cdb48a',a:.35})}
