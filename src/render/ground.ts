/** The ground layer, painted once per map and view, and the footprints on it. */
import { hyp, rng } from '../core/math';
import { line, mkc, oval, poly, shade } from './canvas';
import { view } from './state';
import { P, TH, TW, unP, viewH } from '../sim/projection';
import { rule } from '../sim/rules';
import { sim } from '../sim/state';

export function drawPrints(c,on){const life=rule().print;for(const q of sim.G.prints){const p=P(q.x,q.y);if(!on(p[0],p[1]))continue;const a=P(q.x+Math.cos(q.ang)*.2,q.y+Math.sin(q.ang)*.2),dx=a[0]-p[0],dy=a[1]-p[1],m=hyp(dx,dy)||1,side=q.n%2?1:-1,x=p[0]-dy/m*4.2*side,y=p[1]+dx/m*2.6*side;
 c.globalAlpha=Math.min(1,(life-q.t)/8);c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));const rim=q.wet?'#a9d3e6':sim.L.night?'#fff0cf':'#f3d9a6';oval(c,2,-.6,4.4,2.5,rim+'b0');oval(c,-3.8,-.6,2.7,2.2,rim+'b0');oval(c,2,0,3.6,1.8,'#22140c');oval(c,-3.8,0,2,1.6,'#22140c');c.restore()}c.globalAlpha=1}
export const GS=1.5;
export function dirtyGround(){view.ground=null;if(sim.L?.passages)view.bakedFor=null}
export function paintGround(){const w=(sim.M.w+sim.M.h)*TW,h=(sim.M.w+sim.M.h)*TH;view.GX=viewH()*TW;view.GY=0;view.ground=mkc((w+80)*GS|0,(h+80)*GS|0);const c=view.ground.getContext('2d');c.scale(GS,GS);c.translate(view.GX+40,40);const r=rng(5+sim.G.lvl),base=sim.L.ground;
 const out=P(sim.M.w,sim.M.h);poly(c,[P(-.4,-.4),P(sim.M.w+.4,-.4),P(sim.M.w+.4,sim.M.h+.4),P(-.4,sim.M.h+.4)],base);
 c.save();c.beginPath();[P(-.4,-.4),P(sim.M.w+.4,-.4),P(sim.M.w+.4,sim.M.h+.4),P(-.4,sim.M.h+.4)].forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.clip();
 for(let q=0;q<900;q++){const p=P(r()*sim.M.w,r()*sim.M.h);c.globalAlpha=.16;oval(c,p[0],p[1],30+r()*60,12+r()*26,shade(base,r()*.5-.28))}c.globalAlpha=1;
 const each=(cs,f)=>{for(let j=0;j<sim.M.h;j++)for(let i=0;i<sim.M.w;i++)if(cs.includes(sim.M.at(i,j)))f(...P(i+.5,j+.5),i,j)};
 each(',',(x,y)=>oval(c,x,y,40,21,'#a98c5c'));each(',',(x,y)=>{oval(c,x+r()*8-4,y,33,16,shade('#bfa06c',r()*.12-.06))});
 each(',',(x,y)=>{for(let q=0;q<4;q++)oval(c,x+r()*50-25,y+r()*22-11,1.5+r()*2,1+r(),r()<.5?'#8f7448':'#d6bb88')});
 each('~=',(x,y)=>oval(c,x,y,47,25,'#c2ab74'));each('~=',(x,y)=>oval(c,x,y,39,20.5,'#6f9a94'));
 each('~',(x,y)=>oval(c,x,y,35,18,'#3f7480'));each('=',(x,y)=>{oval(c,x,y,34,17,'#8fae98');for(let q=0;q<4;q++)oval(c,x+r()*44-22,y+r()*20-10,3+r()*3,2+r(),'#cbbb92')});
 each('z',(x,y)=>oval(c,x,y,46,24,'#a3875a'));each('z',(x,y)=>oval(c,x,y,37,19,'#5f4a31'));each('z',(x,y)=>{oval(c,x,y+2,31,15,'#33261a');for(let q=0;q<3;q++)oval(c,x+r()*40-20,y+r()*14-9,2+r()*3,1.4,'#7d6442')});
 // boards lie across the way: over the water or over the ditch
 each('b',(x,y)=>oval(c,x,y,40,20,sim.L.passages?.some(q=>q.k==='bridge'&&hyp(q.at[0]+q.at[2]/2-unP(x,y)[0],q.at[1]+q.at[3]/2-unP(x,y)[1])<3)?'#3f7480':'#4a3826'));
 each('b',(_x,_y,i,j)=>{for(let q=0;q<4;q++){const a=i+q/4+.02,b=a+.21;poly(c,[P(a,j-.02),P(b,j-.02),P(b,j+1.02),P(a,j+1.02)],shade('#9a7345',r()*.24-.14),'#4d3520')}});
 each('t',(x,y)=>oval(c,x,y,36,18,shade('#8b9448',-.12)));
 each('.t',(x,y)=>{for(let q=0;q<9;q++){const a=x+r()*60-30,b=y+r()*28-14;line(c,a,b,a+r()*4-2,b-3-r()*4,1,shade(base,r()*.5-.3))}if(r()<.07){const a=x+r()*30-15;oval(c,a,y,1.6,1.4,r()<.5?'#d63a2e':'#efe6d0')}});
 // no scorch where a bridge went down: the stream runs there now
 const gone=(sim.L.passages||[]).filter(q=>q.k==='bridge'&&sim.G.objs[q.obj].done).map(q=>sim.L.objs.find(o=>o.id===q.obj)!);
 for(const[bx,by]of sim.G.boom){if(gone.some(o=>hyp(bx-o.x!,by-o.y!)<=o.blow!))continue;const p=P(bx,by);oval(c,p[0],p[1],64,32,'#241c16aa');oval(c,p[0],p[1],34,17,'#120d0a')}
 const[a,b,ew,eh]=sim.L.exit;c.setLineDash([9,7]);c.lineWidth=2.5;poly(c,[P(a,b),P(a+ew,b),P(a+ew,b+eh),P(a,b+eh)],'#ffffff14','#ffffffb0');c.setLineDash([]);
 c.restore();view.mini0=null}
