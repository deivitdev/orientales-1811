/** The animated poster of the title screen. */
import { $, still } from '../core/dom';
import { rng } from '../core/math';
import { mkc, oval, poly } from './canvas';
import { figure } from './figures';
import { cartDraw } from './props';
import { blob } from './sprites';
import { view } from './state';

export function poster(){const e=$('poster');if(!e.offsetWidth)return;const w=e.offsetWidth,h=e.offsetHeight;e.width=w*view.dpr;e.height=h*view.dpr;const layer=()=>{const k=mkc(w*view.dpr,h*view.dpr),c=k.getContext('2d');c.scale(view.dpr,view.dpr);return c},A=layer(),B=layer(),T=layer();
 const g=A.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2c3a66');g.addColorStop(.45,'#a3506a');g.addColorStop(.78,'#f0905a');A.fillStyle=g;A.fillRect(0,0,w,h);
 const hill=(c,y,a,f,col,p)=>{c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8)c.lineTo(x,h*y+Math.sin(x/w*f+p)*h*a+Math.sin(x/w*f*2.3+p)*h*a*.3);c.lineTo(w,h);c.fillStyle=col;c.fill()};
 const sg=A.createRadialGradient(w*.62,h*.66,h*.1,w*.62,h*.66,h*.6);sg.addColorStop(0,'#ffe0a088');sg.addColorStop(1,'#ffe0a000');A.fillStyle=sg;A.fillRect(0,0,w,h);oval(A,w*.62,h*.66,h*.17,h*.17,'#ffe0a0');hill(A,.7,.03,5,'#c0606a',1);hill(A,.76,.03,7,'#8a4460',2.4);
 const ts=Math.min(2.6,h/200);T.translate(w*.93,h*.87);T.scale(ts,ts);poly(T,[[-20,6],[-9,-6],[-11,-48],[-30,-70],[30,-70],[12,-48],[10,-6],[24,5]],'#33203a');blob(T,rng(77),0,-88,78,40,'#3c2a44',90);
 hill(B,.93,.018,5,'#2a1b30',3);const F=layer();hill(F,.83,.025,4,'#4c2c4a',.4);
 view.PO={w,h,A:A.canvas,B:B.canvas,T:T.canvas,F:F.canvas,c:e.getContext('2d')};drawPoster()}
export function drawPoster(){if(!view.PO)return;const{w,h,c}=view.PO,r=rng(12),full=k=>c.drawImage(k,0,0,w,h),t=still.matches?0:view.clock;c.setTransform(view.dpr,0,0,view.dpr,0,0);full(view.PO.A);
 for(let q=0;q<9;q++){const rx=w*(.08+r()*.14),x=(w*(.45+r()*.6)+t*(5+q))%(w+rx*2)-rx,y=h*(.1+r()*.42);c.globalAlpha=x<w*.45?.13:.32;oval(c,x,y,rx,h*.012+r()*4,'#ffd0b0')}c.globalAlpha=1;
 for(let i=0;i<7;i++){const k=Math.ceil(i/2),x=(t*26+w*.5)%(w+200)-k*17,y=h*.4+(i%2?1:-1)*k*8+Math.sin(t+i)*3,f=Math.sin(t*7+i)*5;c.beginPath();c.moveTo(x-9,y-f);c.quadraticCurveTo(x-3,y-3,x,y);c.quadraticCurveTo(x+3,y-3,x+9,y-f);c.lineWidth=2;c.strokeStyle='#3a2438';c.stroke()}
 for(let q=0;q<5;q++){c.save();c.translate((w*(.03+q*.062)+t*3.4)%(w+60)-30,h*.785+Math.sin(q)*3);c.scale(.36,.36);cartDraw(c,0,0,1,t*2.2+q);c.restore()}
 full(view.PO.F);const sw=Math.sin(t*.9)*.006;c.save();c.transform(1,0,-sw,1,sw*h*.87,0);full(view.PO.T);c.restore();full(view.PO.B);
 // long shadows towards the viewer, away from the low sun
 const s=Math.min(h/78,w/170),at=i=>[w*(w<640?.2:h<260?.5:h<400?.45:.33)+i*s*22+(i>3?s*6:0)+(w<640?i*4:0),h*.985-Math.abs(i-1.4)*3];c.globalAlpha=.4;for(let i=0;i<5;i++){const[x,y]=at(i),d=(x-w*.62)/w*1.5;poly(c,[[x-s*7,y],[x+s*7,y],[x+s*7+d*90,h+30],[x-s*7+d*90,h+30]],'#0b0610')}c.globalAlpha=1;
 ['j','g','n','s','z'].forEach((k,i)=>{c.save();c.translate(...at(i));c.scale(i>1?-s:s,s*(1+Math.sin(t*1.9+i*1.3)*.008));oval(c,0,0,11,3,'#0006');figure(c,k,false,.9,i%2,1);c.restore()});
 for(let q=0;q<w/3;q++){const x=r()*w,l=8+r()*26,b=r()*14-4+(Math.sin(t*1.8-x*.012)*.6+.3)*l*.35;c.beginPath();c.moveTo(x,h+2);c.quadraticCurveTo(x,h-l*.6,x+b,h-l);c.lineWidth=2;c.strokeStyle=r()<.5?'#16211c':'#2c3326';c.stroke()}}
