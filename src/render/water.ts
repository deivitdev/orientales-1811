/** Waves and shoreline. */
import { PI, hash } from '../core/math';
import { oval } from './canvas';
import { view } from './state';
import { P } from '../sim/projection';
import { sim } from '../sim/state';

// --- water ---
let shoreFor=null,shoreAt='',shore=[];
/** Where water meets land. A bridge that falls changes it without a new map. */
export function shoreline(){const at=(sim.L.passages||[]).map(p=>sim.G.objs[p.obj].done).join();if(shoreFor===sim.M&&shoreAt===at)return shore;shoreFor=sim.M;shoreAt=at;shore=[];const wet=(i,j)=>'~='.includes(sim.M.at(i,j));for(let j=0;j<sim.M.h;j++)for(let i=0;i<sim.M.w;i++)if(sim.M.at(i,j)==='~')for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(sim.M.at(i+a,j+b)!=='X'&&!wet(i+a,j+b))shore.push([i+.5,j+.5,a,b]);return shore}
export function drawWater(c,on){c.lineCap='round';const A=[[],[],[],[]],B=[[],[],[],[]],S=[[],[],[]],put=(l,v,max,x)=>l[Math.min(l.length-1,v/max*l.length|0)].push(x);
 for(let j=0;j<sim.M.h;j++)for(let i=0;i<sim.M.w;i++){const t=sim.M.at(i,j);if(t!=='~'&&t!=='=')continue;const h=hash(i*7.3+j*3.1);if(view.quality<2&&h>.5)continue;const[px,py]=P(i+.5,j+.5);if(!on(px,py))continue;
  // crests drift downstream (towards +y) and fade in and out
  const f=(view.clock*(t==='='?.55:.28)+h)%1,q=P(i+.2+h*.6,j+f),a=Math.sin(f*PI)*(t==='='?.55:.3);if(a>.04)put(h>.6?A:B,a,.56,[q[0],q[1]+Math.sin(view.clock*2+i)*1.2,7+h*9]);
  const g=Math.sin(view.clock*2.4+h*40);if(g>.93){c.globalAlpha=(g-.93)*12;oval(c,px+h*30-15,py+h*10-5,2.2,1.4,'#fff')}}
 // one stroke per brightness step instead of one per wave
 const waves=(l,col)=>l.forEach((w,k)=>{if(!w.length)return;c.globalAlpha=(k+.6)*.14;c.beginPath();for(const[x,y,r]of w){c.moveTo(x-r,y);c.quadraticCurveTo(x-r*.4,y-3,x,y);c.quadraticCurveTo(x+r*.4,y+3,x+r,y)}c.lineWidth=1.5;c.strokeStyle=col;c.stroke()});waves(A,'#eaf5ee');waves(B,sim.L.wave??'#9fcfd0');
 for(const[x,y,a,b]of shoreline()){const p0=P(x,y);if(!on(p0[0],p0[1]))continue;const h=hash(x*3+y*9),k=(Math.sin(view.clock*1.1+h*6)+1)/2,o=.55+k*.16;put(S,k,1.001,[P(x+a*o-b*.42,y+b*o-a*.42),P(x+a*(o+.1),y+b*(o+.1)),P(x+a*o+b*.42,y+b*o+a*.42)])}
 S.forEach((l,k)=>{if(!l.length)return;c.globalAlpha=.22+k*.15;c.beginPath();for(const[p,m,q]of l){c.moveTo(...p);c.quadraticCurveTo(...m,...q)}c.lineWidth=2;c.strokeStyle='#e6f1e6';c.stroke()});c.globalAlpha=1}
