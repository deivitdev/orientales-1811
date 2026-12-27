/** Carts, animals, accidents, loot and flags. */
import type { Ctx } from './canvas';
import { PI, hash, hyp } from '../core/math';
import { line, oval, poly, shade } from './canvas';
import { limb, stride } from './limbs';
import type { SideId } from '../data/sides';
import { raised } from './scenes';
import { view } from './state';
import { wind } from './wind';
import { P, iso } from '../sim/projection';
import { sim } from '../sim/state';

export function barrel(c,x,y){oval(c,x,y+1,8,3.6,'#0004');c.beginPath();c.moveTo(x-5,y);c.quadraticCurveTo(x-8,y-8,x-5,y-15);c.lineTo(x+5,y-15);c.quadraticCurveTo(x+8,y-8,x+5,y);c.quadraticCurveTo(x,y+3,x-5,y);c.fillStyle='#8a5a30';c.fill();oval(c,x,y-15,5,2.2,'#b27c46');line(c,x-6.4,y-4,x+6.4,y-4,1.4,'#2f2a26');line(c,x-6.4,y-11,x+6.4,y-11,1.4,'#2f2a26')}
export function cartDraw(c: Ctx,x: number,y: number,ox?: boolean|number,ph=0,flip?: boolean|number){c.save();c.translate(x,y);if(flip)c.scale(-1,1);oval(c,0,2,34,11,'#0004');
 if(ox)for(const q of[0,9]){const cy=ph*.32+q*.05,nod=Math.sin(ph*2+q)*.9;for(const[l,g]of[[31,0],[34,.5],[45,.3],[48,.8]]){const f=ph?stride(cy+g,4,.65,2.4):[0,0];limb(c,[l,-10+q],[l+f[0],3+q*.5-f[1]],6.6,6.8,l<40?1:-1,3,'#6e4a2e','#5a3b24',1)}oval(c,39,-14+q*.6,13,7,q?'#a8764a':'#8e6240');oval(c,53,-17+q*.6+nod,5,4,'#8e6240');line(c,53,-20+q*.6+nod,58,-25+q*.6+nod,1.6,'#efe6d0')}
 if(ox)line(c,16,-12,52,-18,2.4,'#5b3d24');
 poly(c,[[-26,-12],[24,-12],[24,-20],[-26,-20]],'#6e4a2c');c.beginPath();c.moveTo(-27,-18);c.quadraticCurveTo(-28,-48,-2,-48);c.quadraticCurveTo(25,-48,25,-18);c.closePath();c.fillStyle='#c9a86a';c.fill();for(let q=-22;q<24;q+=6){c.beginPath();c.moveTo(q,-18);c.quadraticCurveTo(q*1.05,-40,q*.7,-47);c.lineWidth=1;c.strokeStyle='#967643';c.stroke()}
 c.beginPath();c.arc(0,-11,13,0,7);c.lineWidth=3.4;c.strokeStyle='#452d1a';c.stroke();for(let q=0;q<4;q++){const a=ph*.25+q*PI/4;line(c,-Math.cos(a)*12,-11-Math.sin(a)*12,Math.cos(a)*12,-11+Math.sin(a)*12,2,'#5b3d24')}oval(c,0,-11,3.4,3.4,'#8b6238');c.restore()}
export function horse(c,x,y,col,ph,flip,go){c.save();const b=go?Math.sin(ph*1.2)*3:Math.sin(ph)*.4;c.translate(x,y);if(flip)c.scale(-1,1);oval(c,0,0,18,6,'#0004');const hoof='#1f1510',graze=!go&&Math.sin(ph*.45)>.35?Math.min(1,(Math.sin(ph*.45)-.35)*4):0;
 for(const[l,q,far]of[[-10,.5,1],[9,.1,1],[-8,.62,0],[11,.22,0]]){const f=go?stride(ph*1.2/6.283+q,9,.36,6):[Math.sin(ph*.3+q*9)>.93?1.5:0,0],e=limb(c,[l,-13-b],[l+f[0],-1-f[1]],6.4,6.6,l<0?1:-1,far?2.6:3,shade(col,far?-.42:-.2),shade(col,far?-.48:-.3),1);line(c,e[0],e[1],e[0]+1.2,e[1]+.6,2.6,hoof)}
 c.translate(0,-b);if(go)c.rotate(Math.cos(ph*1.2)*.07);oval(c,0,-16,15,7.5,col);oval(c,-2,-18.5,11,3.4,shade(col,.1));c.save();c.translate(10,-19);c.rotate(graze*1.25+(go?.16+Math.sin(ph*1.2)*.08:Math.sin(ph*.5)*.04));poly(c,[[-3,0],[5,-13],[10,-12],[6,7]],col);oval(c,11,-11,6,3.2,col);line(c,8,-14,8.6,-17,1.6,col);line(c,-1,-2,5,-14,2.6,hoof);c.restore();
 const tw=go?-9:Math.sin(ph*1.3)*2;c.beginPath();c.moveTo(-14,-18);c.quadraticCurveTo(-19+tw*.4,-16+tw*.3,-20+tw,-7+(go?-8:0));c.lineWidth=3;c.lineCap='round';c.strokeStyle=hoof;c.stroke();c.restore()}
// guard dog: a lean brindle hound seen from the side
export function dogArt(c,d,p){const mv=d.path.length>0,eat=d.st==='eat'&&!mv,bark=d.st==='bark'&&!mv,ph=d.ph*1.5,flip=P(d.x+Math.cos(d.ang),d.y+Math.sin(d.ang))[0]<p[0],col='#3a2e28',tan='#d6a468',dk='#1c1512',b=mv?Math.abs(Math.sin(ph))*1.6:0,yap=bark?Math.max(0,Math.sin(view.clock*7.4)):0;
 c.save();c.translate(p[0],p[1]);c.scale(flip?-1.3:1.3,1.3);oval(c,0,0,12,4,'#0004');
 for(const[x,q,far]of[[-7,.5,1],[6,0,1],[-5.4,.62,0],[7.4,.12,0]]){const f=mv?stride(ph/6.283+q,6,.4,4):[0,0],e=limb(c,[x,-8.5-b],[x+f[0],-1-f[1]],4,4.2,x<0?1:-1,far?1.7:2,far?'#6d5236':col,far?'#8a6840':tan,.8);line(c,e[0],e[1],e[0]+1.4,e[1]+.4,1.8,far?'#8a6840':tan)}
 c.translate(0,-b);c.beginPath();c.moveTo(-9,-11.5);c.quadraticCurveTo(-13,-14,-14.5,-17.5+Math.sin(view.clock*(eat||bark?11:4))*2);c.lineWidth=1.9;c.lineCap='round';c.strokeStyle=col;c.stroke();
 oval(c,-1,-10.8,9.4,4,col);oval(c,5,-11,4.6,4.8,col);oval(c,7.2,-9.6,2.2,2.8,tan);line(c,-7,-13.6,4,-14.6,1.2,'#75625a');
 c.save();c.translate(8,-13);c.rotate(eat?1.05+Math.sin(view.clock*9)*.1:bark?-.35-yap*.12:Math.sin(view.clock*1.3+d.ph)*.06);line(c,0,1,3.4,-3,4.4,shade(col,.06));oval(c,4.4,-4,3.4,3,col);poly(c,[[5.4,-5.6],[11,-4.2],[11,-2.6-yap],[5.6,-1.4]],tan);oval(c,10.8,-3.9,.9,.8,dk);if(yap>.2)poly(c,[[6,-1.8],[10,-1.4+yap*1.6],[6.2,-.4]],'#a4483c');poly(c,[[2.6,-6],[1.2,-10],[4.8,-6.8]],dk);oval(c,5.6,-5.4,.9,.8,tan);oval(c,5.9,-4.9,.6,.6,'#0c0806');c.restore();
 line(c,7,-14.6,9.2,-10.4,1.5,'#d8452f');c.restore();if(eat){const m=flip?-1:1;oval(c,p[0]+m*17,p[1]-.5,3,1.6,'#a8543c')}}
type FlagId = SideId | 'treintaytres';
const BANDS: Record<FlagId, [from: number, to: number, colour: string][]>={royal:[[0,.27,'#c02a26'],[.27,.73,'#efc23a'],[.73,1,'#c02a26']],portugal:[[0,1,'#f1ece0']],brazil:[[0,1,'#1f7a45']],treintaytres:[[0,1/3,'#4f8fd0'],[1/3,2/3,'#f4f1e6'],[2/3,1,'#c8352c']]};
/** The cloth of a flag. at: point at a fraction of its width and height; tint: how light it is there. */
function cloth(c,k: FlagId,at: (u: number,v: number)=>number[],tint: (u: number)=>number,big?: boolean){const n=12;
 for(const[a,b,col]of BANDS[k])for(let i=0;i<n;i++)poly(c,[at(i/n,a),at((i+1.1)/n,a),at((i+1.1)/n,b),at(i/n,b)],shade(col,tint(i/n)));
 if(k==='portugal'){const m=at(.5,.5);oval(c,m[0],m[1],4.6,6,'#b3322a');oval(c,m[0],m[1],2.6,3.6,'#2f5f96')}
 if(k==='brazil'){const edge=[...Array(7)].map((_,q)=>[q/6*.84+.08,.5-(q<3?q:6-q)/3*.4]);poly(c,[...edge.map(q=>at(q[0],q[1])),...edge.reverse().map(q=>at(q[0],1-q[1]))],'#efcb35')}
 if(k==='treintaytres'&&big){const a=at(.5,.5),l=at(.4,.5),r=at(.6,.5);c.save();c.translate(a[0],a[1]);c.rotate(Math.atan2(r[1]-l[1],r[0]-l[0]));c.font='700 5.2px "Alegreya Sans",sans-serif';c.textAlign='center';c.fillStyle='#1d1c20';c.fillText('LIBERTAD O MUERTE',0,1.8);c.restore()}}
/** A flag filling a portrait. */
export function flagFace(c,k: FlagId){cloth(c,k,(u,v)=>[14+u*152,42+v*98+Math.sin(u*6)*5],u=>Math.cos(u*6)*.12)}
export function drawFlag(c,s){const p=P(s.x0+.05,s.y0+.05),H=112,up=sim.L.raise&&Math.abs(s.x0+.05-sim.L.raise[0])<.1?raised():null,big=up!=null&&up>0;oval(c,p[0],p[1],4,2,'#0005');line(c,p[0],p[1],p[0],p[1]-H,2.6,'#5a4026');oval(c,p[0],p[1]-H-1,2.4,2.4,'#d9b25a');if(up===0)return;
 const W=big?58:34,h=big?34:21,y0=big?(1-up!)*(H-46):0,w=.6+Math.max(0,wind(s.x0,s.y0))*.6,at=(u,v)=>[p[0]+u*W,p[1]-H+3+y0+v*h+Math.sin(u*7-view.clock*6)*4*u*w+u*u*(1.4-w)*7];
 cloth(c,big?'treintaytres':sim.L.side,at,u=>Math.cos(u*7-view.clock*6)*.16-.05,big)}
function flames(c,x,y,n,w,h,seed=0){for(let k=0;k<n;k++){const q=h*(.7+hash(k*3+seed)*.5)+Math.sin(view.clock*9+k*2+seed)*h*.16,u=x+(k/(n-1||1)-.5)*w;c.beginPath();c.moveTo(u-w/n,y);c.quadraticCurveTo(u-w/n*.6,y-q*.6,u+Math.sin(view.clock*7+k)*3,y-q);c.quadraticCurveTo(u+w/n*.8,y-q*.5,u+w/n,y);c.fillStyle=k%2?'#ffd75e':'#ff8a32';c.fill()}}
export function hazArt(c,h){const p=P(h.x,h.y);c.save();
 if(h.ty==='cart'){const d=P(h.tx,h.ty2)[0]>=P(h.x0,h.y0)[0],ph=hyp(h.x-h.x0,h.y-h.y0)*9;if(h.done){c.translate(p[0],p[1]-3);c.rotate(d?.32:-.32);c.translate(-p[0],-p[1]+3)}cartDraw(c,p[0],p[1],0,ph,!d);if(!h.done&&!h.roll){const k=d?1:-1;poly(c,[[p[0]+k*10,p[1]+4],[p[0]+k*20,p[1]+4],[p[0]+k*19,p[1]-4]],'#6b4a2c')}}
 else if(h.ty==='wood'){c.translate(p[0],p[1]);const log=(x,y,l,a)=>{c.save();c.translate(x,y);c.rotate(a);line(c,-l,0,l,0,6.4,'#7a5534');line(c,-l,-1.6,l,-1.6,1.4,'#a07a50');oval(c,l,0,2.6,3.3,'#d3ad78');oval(c,l,0,1.2,1.6,'#9c7444');c.restore()};oval(c,0,2,24,8,'#0003');if(h.done){log(-16,3,13,.5);log(10,8,13,-.35);log(2,-4,13,.12);log(22,-2,11,.9);log(-10,-9,12,-.7)}else{line(c,-13,1,-13,-20,3,'#4d3522');line(c,14,1,14,-20,3,'#4d3522');for(const[x,y]of[[0,-2],[0,-8.4],[1,-14.8],[-1,-21]])log(x,y,15,-.1)}}
 else if(h.ty==='torch'){const lit=h.burn>0;c.translate(p[0],p[1]);oval(c,0,1,10,4.4,'#231814');for(const a of[-7,0,7])line(c,-a,-2,a,1.5,3,'#5c3c22');if(!h.done){const k=.5+Math.sin(view.clock*3)*.3;c.globalAlpha=k;oval(c,0,-1,6,2.6,'#ff7a32');c.globalAlpha=1}c.translate(-p[0],-p[1]);if(lit){const q=P(h.tx,h.ty2),k=Math.min(1,h.burn/4);flames(c,q[0],q[1]+6,9,64*k,40*k,3);flames(c,q[0],q[1]-14,6,36*k,38*k,8)}else if(h.done){const q=P(h.tx,h.ty2);c.globalAlpha=.55;oval(c,q[0],q[1]-12,24,14,'#1b1410')}}
 else if(!h.done){const y=p[1]-38+Math.sin(view.clock*1.2)*.8;line(c,p[0],y-14,p[0],y-9,2,'#4d3826');c.beginPath();c.moveTo(p[0],y-11);c.bezierCurveTo(p[0]+11,y-9,p[0]+9,y+6,p[0]+1,y+11);c.bezierCurveTo(p[0]-9,y+7,p[0]-11,y-8,p[0],y-11);c.fillStyle='#b89a6a';c.fill();for(const q of[-5,0,5])line(c,p[0]-6+Math.abs(q)*.4,y+q,p[0]+6-Math.abs(q)*.4,y+q+1,1,'#8a6f45');oval(c,p[0]+1,y+7,2,1.6,'#2b1d12');for(let q=0;q<4;q++){const a=view.clock*(3+q)+q*2;oval(c,p[0]+Math.cos(a)*13,y+Math.sin(a*1.3)*9,1.2,1,'#2b2010')}}
 c.restore()}
export function twinkle(c,x,y,seed){const k=Math.max(0,Math.sin(view.clock*2.6+seed));c.globalAlpha=.35+k*.65;const q=2+k*3.4;line(c,x-q,y,x+q,y,1.3,'#ffe9a0');line(c,x,y-q*1.3,x,y+q*1.3,1.3,'#ffe9a0');c.globalAlpha=1}
export function lootArt(c,b){const p=P(b.x,b.y),full=b.items.length>0;c.save();c.translate(p[0],p[1]);oval(c,-3,1,13,5,'#0004');
 if(b.ty==='sack'){if(full){c.beginPath();c.moveTo(-8,0);c.quadraticCurveTo(-11,-10,-3,-13);c.lineTo(3,-13);c.quadraticCurveTo(11,-10,8,0);c.quadraticCurveTo(0,3,-8,0);c.fillStyle='#b89b68';c.fill();poly(c,[[-8,0],[-9.4,-6],[-3,-13],[-1,-13],[-4,1]],'#8f7547');poly(c,[[-4,-17],[4,-17],[2.6,-12.6],[-2.6,-12.6]],'#cbb07c');line(c,-3,-13,3,-13,1.8,'#7a3026')}else{oval(c,0,-1.5,10,3.4,'#a58a5a');line(c,-6,-2,5,-3,1.2,'#806840')}}
 else{const chest=b.ty==='chest',w=chest?.36:.32,h=chest?9:13,col=chest?'#6e4327':'#9a7443';const Q=iso,F=(q,f)=>poly(c,q,f);F([Q(w,-w,0),Q(w,w,0),Q(w,w,h),Q(w,-w,h)],shade(col,-.05));F([Q(-w,w,0),Q(w,w,0),Q(w,w,h),Q(-w,w,h)],shade(col,-.3));F([Q(-w,-w,h),Q(w,-w,h),Q(w,w,h),Q(-w,w,h)],full?shade(col,.16):'#1d130c');
  const m=Q(0,w,h*.55),n=Q(0,w,h);if(chest){for(const e of[-w*.7,w*.7]){const a=Q(e,w,0),d=Q(e,w,h);line(c,...a,...d,1.6,'#c9a24a')}oval(c,m[0],m[1],1.9,2.2,'#e9c04b')}else{line(c,...Q(-w,w,1),...Q(w,w,h-1),1.4,'#6b4e2b');line(c,...Q(w,w,1),...Q(w,-w,h-1),1.4,'#7d5d36')}
  if(!full){F([Q(-w,-w,h),Q(w,-w,h),Q(w,-w-.1,h+9),Q(-w,-w-.1,h+9)],shade(col,-.12))}else if(chest)line(c,...Q(-w,w,h-3),...Q(w,w,h-3),.9,'#2b1a10')}
 if(full)twinkle(c,8,-17,b.x*3);c.restore()}
