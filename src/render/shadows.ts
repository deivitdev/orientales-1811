/** Cast shadows. Those of buildings are baked once per map and view. */
import type { Point } from '../sim/types';
import { PI, hull, hyp } from '../core/math';
import { AN } from './anim';
import { castSprite } from './blit';
import { cv, line, mkc, oval, poly } from './canvas';
import { darkOf, staticSp, treeSp } from './sprites';
import { view } from './state';
import { birdAt } from './wildlife';
import { wind } from './wind';
import { tileOf } from '../sim/path';
import { P, TH, TW, viewH } from '../sim/projection';
import { sim } from '../sim/state';

// buildings, walls and props never move, so their shadows are baked once per map
const SHS=.6;
let baked=null;
function bakeShadows(){if(view.bakedFor===sim.M)return baked;view.bakedFor=sim.M;const w=(sim.M.w+sim.M.h)*TW+80,h=(sim.M.w+sim.M.h)*TH+80;baked=mkc(w*SHS|0,h*SHS|0);const c=baked.getContext('2d'),D=sim.L.sun;c.scale(SHS,SHS);c.translate(viewH()*TW+40,40);
 c.beginPath();[P(0,0),P(sim.M.w,0),P(sim.M.w,sim.M.h),P(0,sim.M.h)].forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.clip();
 const T=(x: number,y: number,z: number): Point=>{const p=P(x,y);return[p[0]+D[0]*z,p[1]+D[1]*z]},solid=(...pts)=>poly(c,hull(pts),'#000'),box=(a,b,d,e,z)=>solid(T(a,b,0),T(d,b,0),T(d,e,0),T(a,e,0),T(a,b,z),T(d,b,z),T(d,e,z),T(a,e,z));
 for(const s of sim.M.st){const{x0:a,y0:b,x1:d,y1:e}=s,w=d-a,h=e-b,mx=(a+d)/2,my=(b+e)/2,roof=(z,rh,o)=>{box(a-o,b-o,d+o,e+o,z);const R=w>=h?[[a-o,my],[d+o,my]]:[[mx,b-o],[mx,e+o]],F=[[a-o,b-o],[d+o,b-o],[d+o,e+o],[a-o,e+o]];solid(...F.map(q=>T(q[0],q[1],z)),...R.map(q=>T(q[0],q[1],z+rh)))};
  if(s.k==='ranch')roof(s.hh-3,h>w?w*11:h*13,.35);else if(s.k==='chapel'){roof(s.hh-3,34,.2);box(mx-.8,e-1,mx+.8,e,138);solid(T(mx-.8,e-1,138),T(mx+.8,e-1,138),T(mx+.8,e,138),T(mx-.8,e,138),T(mx,e-.5,166));const u=T(mx,e-.5,164),v=T(mx,e-.5,182);line(c,...u,...v,3,'#000')}
  else if(s.k==='store')roof(s.hh-3,22,.15);else if(s.k==='tent')solid(T(a,b,0),T(d,b,0),T(d,e,0),T(a,e,0),T(mx,b,60),T(mx,e,60));else if(s.k==='wall'||s.k==='bell')box(a,b,d,e,38);else if(s.k==='gate'){if(!s.v)box(w<h?mx-.1:a,w<h?b:my-.1,w<h?mx+.1:d,w<h?e:my+.1,40)}
  else if(s.k==='fence'){for(const[x,y]of[[.2,.25],[.7,.2],[.45,.5],[.2,.75],[.75,.75]])line(c,...T(a+x,b+y,0),...T(a+x,b+y,32),4,'#000');line(c,...T(a+.2,b+.75,21),...T(a+.75,b+.75,21),2,'#000');line(c,...T(a+.75,b+.75,21),...T(a+.7,b+.2,21),2,'#000')}
  else if(s.k==='post')line(c,...T(mx,my,0),...T(mx,my,34),6,'#000');else if(s.k==='flag')line(c,...T(mx,my,0),...T(mx,my,112),2.6,'#000');else if(s.k==='cart')box(a+.35,b+.2,d-.35,e-.2,44);else if(s.k==='beacon'){for(const o of[.2,.8])line(c,...T(a+o,b+.5,0),...T(a+.5,b+.5,26),4,'#000')}
  else if('oven table keg gun arms tar'.includes(s.k))box(a+.15,b+.15,d-.15,e-.15,s.k==='gun'?20:s.k==='arms'?26:14)}
 return baked}
// silhouette of a person laid along d
function castMan(c,x,y,d,ph,mv,gun){const T=(u: number,h: number): Point=>[x+u+d[0]*h,y+d[1]*h],s=mv?Math.sin(ph)*4:0;line(c,...T(-3+s,0),...T(-1,14),4,'#000');line(c,...T(3-s,0),...T(1,14),4,'#000');line(c,...T(0,14),...T(0,27),11,'#000');line(c,...T(0,30),...T(0,35),8,'#000');line(c,...T(0,36),...T(0,43),7,'#000');if(gun)line(c,...T(4,14),...T(-5,39),2,'#000')}
export function drawShadows(c,port,on){const k=.5,s=view.shC.getContext('2d'),D=sim.L.sun,night=!!sim.L.night;s.setTransform(1,0,0,1,0,0);s.clearRect(0,0,view.shC.width,view.shC.height);s.setTransform(k*port.z,0,0,k*port.z,k*port.ox,k*port.oy);
 s.globalAlpha=night?.62:1;const b=bakeShadows();s.drawImage(b,-viewH()*TW-40,-40,b.width/SHS,b.height/SHS);
 for(const t of sim.M.st)if(t.k==='tree'||t.k==='ombu'){const p=P((t.x0+t.x1)/2,(t.y0+t.y1)/2);if(!on(p[0],p[1]))continue;const palm=sim.M.palm&&t.v!==3,sp=t.k==='ombu'?darkOf('ombu',staticSp(t)):darkOf((palm?'p':'t')+t.v,treeSp(t.v,sim.M.palm));castSprite(s,sp,p[0],p[1],[D[0]+wind(t.x0,t.y0)*(palm?.05:.03),D[1]])}
 const folk: any[][]=[...sim.G.foes.filter(f=>!f.carried).map(f=>[f,f.path.length&&!f.down&&!f.talk&&f.hold<=0,f.ty==='s',f.down]),...sim.G.units.filter(u=>!u.gone&&u.hp>0).map(u=>[u,u.path.length,u.k==='j',u.low||tileOf(u)==='~'])];
 for(const[e,mv,gun,flat]of folk){const p=P(e.x,e.y);if(!on(p[0],p[1]))continue;if(e.npc&&e.k!=='scout'){for(const[u,h,w]of[[0,24,46],[36,14,22]]){const f=e.path.length&&P(e.path[0][0],e.path[0][1])[0]>p[0]?1:-1;line(s,p[0]+u*f,p[1],p[0]+u*f+D[0]*h,p[1]+D[1]*h,w*.5,'#000')}continue}if(flat){oval(s,p[0]+D[0]*5,p[1]+D[1]*5,17,7,'#000');continue}castMan(s,p[0],p[1],D,(AN.get(e.id)?.ph||0)*2*PI,mv,gun)}
 for(const h of view.herd)if(on(h.p[0],h.p[1])){line(s,h.p[0]-9+D[0]*15,h.p[1]+D[1]*15,h.p[0]+9+D[0]*15,h.p[1]+D[1]*15,12,'#000');for(const l of[-9,9])line(s,h.p[0]+l,h.p[1],h.p[0]+l+D[0]*14,h.p[1]+D[1]*14,3,'#000')}
 // firelight throws a second, flickering shadow away from the flames
 if(night&&view.quality)for(const[fx0,fy]of sim.M.fires){const q=P(fx0,fy);if(!on(q[0],q[1]))continue;for(const[e,mv,gun,flat]of folk){const p=P(e.x,e.y),dx=p[0]-q[0],dy=(p[1]-q[1])*1.6,d=hyp(dx,dy)/TW/1.2;if(flat||d>5.5||d<.3)continue;const n=hyp(dx,dy),l=(.55+d*.2)*(1+Math.sin(view.clock*9+fx0)*.06);s.globalAlpha=.95*(1-d/5.5);castMan(s,p[0],p[1],[dx/n*l,dy/n*l*.6],(AN.get(e.id)?.ph||0)*2*PI,mv,gun)}}
 s.globalAlpha=1;for(const b of view.flocks)for(let i=0;i<b.n;i++){const[x,y]=birdAt(b,i);oval(s,x+D[0]*90,y+140+D[1]*90,5,2,'#0008')}
 c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=sim.L.sha;c.drawImage(view.shC,0,0,cv.width,cv.height);c.restore()}
