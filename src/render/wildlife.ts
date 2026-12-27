/** Birds, fireflies and butterflies. Visual only, never touches the game state. */
import { still } from '../core/dom';
import { hash, hyp } from '../core/math';
import { line, oval, poly } from './canvas';
import { view } from './state';
import { P, viewAng } from '../sim/projection';
import { sim } from '../sim/state';

// --- animals ---
let terosFor=null,nextFlock=3;
export const birdAt=(b,i)=>{const r=Math.ceil(i/2),s=i%2?1:-1;return[b.x-r*17*Math.sign(b.vx),b.y+s*r*9+Math.sin(view.clock*1.4+i)*3]};
export function animals(dt){if(terosFor!==sim.M){terosFor=sim.M;view.teros=[];for(let q=0;view.teros.length<9&&q<400;q++){const x=hash(q+sim.G.lvl*50)*sim.M.w,y=hash(q*1.7+9)*sim.M.h;if(sim.M.at(x|0,y|0)==='.')view.teros.push({x,y,z:0,a:0,st:0,h:q})}view.flocks=[];nextFlock=3}
 if(still.matches)return;
 nextFlock-=dt;if(nextFlock<0&&sim.G.lvl!==1){nextFlock=14+Math.random()*16;const d=Math.random()<.5?1:-1;view.flocks.push({x:view.cam.x-d*(view.vw/2/view.cam.z+160),y:view.cam.y+(Math.random()-.6)*view.vh*.7/view.cam.z,vx:d*(70+Math.random()*30),n:5+(Math.random()*5|0),l:40})}
 view.flocks=view.flocks.filter(b=>(b.l-=dt)>0);for(const b of view.flocks){b.x+=b.vx*dt;b.y-=9*dt}
 for(const t of view.teros){if(t.st===0){const s=([...sim.G.units,...sim.G.foes] as any[]).find(e=>!e.down&&!e.gone&&e.path.length&&hyp(e.x-t.x,e.y-t.y)<1.9);if(s){t.st=1;t.a=Math.atan2(t.y-s.y,t.x-s.x)}}
  else{t.z+=dt*(t.st===1?46:-46);t.x+=Math.cos(t.a)*dt*3.4;t.y+=Math.sin(t.a)*dt*3.4;if(t.st===1&&t.z>95)t.st=2;if(t.st===2&&t.z<=0){t.z=0;const ok=sim.M.at(Math.floor(t.x),Math.floor(t.y));if('.,t'.includes(ok))t.st=0;else{t.st=1;t.z=1;t.a=Math.atan2(sim.M.h/2-t.y,sim.M.w/2-t.x)}}}}}
export function tero(c,t){const p=P(t.x,t.y),fl=Math.cos(t.a+viewAng())-Math.sin(t.a+viewAng())<0?-1:1;c.save();c.translate(p[0],p[1]-t.z);c.scale(fl,1);
 if(t.z>0){const f=Math.sin(view.clock*17+t.h)*7;poly(c,[[-2,-7],[3,-7],[-2,-8-f],[-9,-9-f*1.2]],'#f2efe6');poly(c,[[-9,-9-f*1.2],[-2,-8-f],[-6,-7-f*.6]],'#26231f')}
 else{const peck=Math.sin(view.clock*.9+t.h)>.72&&!still.matches;c.translate(peck?0:Math.sin(view.clock*.7+t.h)*2,0);line(c,-1,-5,-1,0,1,'#a8433a');line(c,1.6,-5,1.6,0,1,'#a8433a');if(peck){c.translate(0,-5);c.rotate(.55+Math.sin(view.clock*13)*.12);c.translate(0,5)}}
 oval(c,0,-7,6,3.3,'#8a7d68');oval(c,1.5,-5.6,3.6,2,'#f2efe6');line(c,4,-8,6.4,-12,2.6,'#2b2723');oval(c,7,-12.4,2.3,2,'#8a7d68');line(c,6,-13.6,2.4,-15.6,1,'#26231f');line(c,8.6,-12.2,11,-11.8,1,'#c4483c');c.restore()}
export function sky(c,on){for(const b of view.flocks)for(let i=0;i<b.n;i++){const[x,y]=birdAt(b,i),f=Math.sin(view.clock*8+i*.8)*6,s=Math.sign(b.vx);c.beginPath();c.moveTo(x-9,y-f);c.quadraticCurveTo(x-3,y-3,x,y);c.quadraticCurveTo(x+3,y-3,x+9,y-f);c.lineWidth=2.4;c.strokeStyle='#2c2a30';c.stroke();line(c,x,y,x+4*s,y+1,2.4,'#2c2a30')}
 for(const t of view.teros)if(t.z>0)tero(c,t);
 if(!view.quality||still.matches)return;
 for(let q=0;q<60;q++){const x=hash(q*2.3)*sim.M.w+Math.sin(view.clock*.33+q)*1.5,y=hash(q*5.9+3)*sim.M.h+Math.cos(view.clock*.27+q*1.7)*1.5,p=P(x,y,14+Math.sin(view.clock*.9+q)*9);if(!on(p[0],p[1]))continue;
  if(sim.G.lvl===1){const a=Math.max(0,Math.sin(view.clock*1.6+q*2.4));if(a>.1){c.globalAlpha=a*.28;oval(c,p[0],p[1],8,8,'#c8ff7a');c.globalAlpha=a;oval(c,p[0],p[1],1.7,1.7,'#f2ffc0')}}
  else if(q%3===0){const f=Math.abs(Math.sin(view.clock*11+q))*2.6+.5,col=['#f4d24e','#f3efe4','#e07a3a'][q/3%3|0];oval(c,p[0]-f*.7,p[1],f,1.9,col);oval(c,p[0]+f*.7,p[1],f,1.9,col);line(c,p[0],p[1]-1.4,p[0],p[1]+1.6,.8,'#2b2420')}
  else{const e=(view.clock*16+q*97)%900;c.globalAlpha=.75;const u=p[0]+e-450,v=p[1]-10+Math.sin(view.clock+q)*8;for(let g=0;g<5;g++){const a=g*1.26+view.clock*.5;line(c,u,v,u+Math.cos(a)*2.6,v+Math.sin(a)*2.6,.7,'#fffbe9')}c.globalAlpha=1}}c.globalAlpha=1}
