/** Turns the simulation's queued events into sounds and particles. */
import { snd } from '../audio/sfx';
import { view } from './state';
import { P, TW } from '../sim/projection';
import { sim } from '../sim/state';

export function drain(){for(const e of sim.events){snd(e.k);if(e.k==='spot'||e.k==='boom')try{navigator.vibrate?.(e.k==='boom'?120:45)}catch{}
 const p=e.x!=null?P(e.x,e.y,20):null,q=e.tx!=null?P(e.tx,e.ty,18):null;
 if(e.k==='shot'){view.parts.push({ln:1,x:p[0],y:p[1],tx:q[0],ty:q[1],l:.15},{g:4,wx:e.x,wy:e.y,l:.2});for(let i=0;i<7;i++)view.parts.push({x:p[0],y:p[1]-4,vx:Math.random()*30-15,vy:-12-Math.random()*16,l:1.3,r:4,c:'#d8d4c8aa'})}
 if(e.k==='gain')view.parts.push({txt:e.text,x:p[0],y:p[1]-32-e.q*15,l:1.7,c:e.c});
 if(e.k==='coin'){for(let i=0;i<2;i++)view.pings.push({x:e.tx,y:e.ty,l:.5+i*.2,r:5.5*TW,c:'#e9c04b'})}
 if(e.k==='arrow'||e.k==='bolas'||e.k==='coin'||e.k==='feed')view.parts.push({fly:e.k==='feed'?'c':e.k[0],x:p[0],y:p[1],tx:q[0],ty:q[1],l:.28,L:.28});
 if(e.k==='smoke'){view.parts.push({fly:'a',x:p[0],y:p[1],tx:q[0],ty:q[1],l:.3,L:.3});for(let i=0;i<14;i++)view.parts.push({x:q[0],y:q[1]+10,vx:Math.random()*90-45,vy:-Math.random()*34,l:1+Math.random(),r:6,gr:16,c:'#e9e6de',a:.4})}
 if(e.k==='song')for(let i=0;i<3;i++)view.parts.push({note:1,x:p[0]+i*13-13,y:p[1]-26-i*4,l:1.5+i*.35,c:i%2?'#ffe9a0':'#ffd68a'});
 if(e.k==='click'&&p)view.parts.push({x:p[0],y:p[1],vx:4,vy:-14,l:.7,r:2,gr:6,c:'#d8d4c8aa'});
 if(e.k==='snip'&&p)for(let i=0;i<6;i++)view.parts.push({x:p[0]+Math.random()*14-7,y:p[1],vx:Math.random()*24-12,vy:-14,l:.6,r:1.6,gr:1,c:'#a9d4ea'});
 if(e.k==='crash'){view.shake=.35;for(let i=0;i<16;i++)view.parts.push({x:p[0]+Math.random()*30-15,y:p[1]+12,vx:Math.random()*50-25,vy:-Math.random()*26,l:1,r:4,gr:12,c:'#cdb48a',a:.45})}
 if(e.k==='boom'){view.shake=1;view.parts.push({g:14,wx:e.x,wy:e.y,l:1});for(let i=0;i<46;i++){const a=Math.random()*7,v=Math.random()*130;view.parts.push({x:p[0],y:p[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v*.5-40-Math.random()*50,l:.5+Math.random()*1.8,r:8+Math.random()*10,c:['#ffd75e','#ff8a32','#5a4a40cc','#332a26cc'][i%4]})}view.ground=null}
 if(e.k==='hit')for(let i=0;i<8;i++)view.parts.push({x:p[0],y:p[1],vx:Math.random()*60-30,vy:-Math.random()*40,l:.4,r:1.5,c:'#b32318'})}
 sim.events=[]}
