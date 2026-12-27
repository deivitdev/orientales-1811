/** Draws one frame of a mission. */
import { still } from '../core/dom';
import { PI, hash, hyp, inside } from '../core/math';
import { ABI } from '../data/skills';
import { putCut, putSkew } from './blit';
import { snap, toScr } from './camera';
import { cx, line, oval, poly, shade } from './canvas';
import { cone, lateGround } from './cones';
import { GS, paintGround } from './ground';
import { drawMarks } from './marks';
import { drawMini } from './minimap';
import { emit } from './particles';
import { drawPlans, planMarks } from './plans';
import { barrel, dogArt, drawFlag, hazArt, horse, lootArt, twinkle } from './props';
import { drawClouds, drawSong, note, songSpots } from './clouds';
import { captive, man, rig } from './rig';
import { afloat, beaconLit, light, wrecks } from './scenes';
import { drawShadows } from './shadows';
import { puffSp, put, staticSp, treeSp } from './sprites';
import { view } from './state';
import { covered, drawUnit, lookOf } from './units';
import { drawWater } from './water';
import { animals, sky, tero } from './wildlife';
import { wind } from './wind';
import { ready, spent, spot } from '../sim/goals';
import { FUSE } from '../data/tuning';
import { horseAt } from '../sim/hazards';
import { tileOf } from '../sim/path';
import { P, TH, TW, behind, iso, viewBox, viewH } from '../sim/projection';
import { foeById, unit } from '../sim/rules';
import { ruined } from '../sim/sabotage';
import { smoky } from '../sim/smoke';
import { SONG } from '../data/tuning';
import { session, sim } from '../sim/state';
import { TU, tutShown } from '../ui/tutorial';

export function render(dt){view.clock+=dt;if(!view.ground)paintGround();const c=cx;
 c.setTransform(view.dpr,0,0,view.dpr,0,0);c.fillStyle=shade(sim.L.ground,-.72);c.fillRect(0,0,view.vw,view.vh);
 const sx=view.shake>0?(Math.random()-.5)*view.shake*14:0,sy=view.shake>0?(Math.random()-.5)*view.shake*14:0;view.shake=Math.max(0,view.shake-dt*1.6);
 const base=()=>c.setTransform(view.dpr*view.cam.z,0,0,view.dpr*view.cam.z,view.dpr*(view.vw/2-view.cam.x*view.cam.z+sx),view.dpr*(view.vh/2-view.cam.y*view.cam.z+sy));base();
 c.drawImage(view.ground,-view.GX-40,-40,view.ground.width/GS,view.ground.height/GS);
 lateGround(c);
 const X0=view.cam.x-view.vw/2/view.cam.z-100,X1=view.cam.x+view.vw/2/view.cam.z+100,Y0=view.cam.y-view.vh/2/view.cam.z-60,Y1=view.cam.y+view.vh/2/view.cam.z+150,on=(x,y)=>x>X0&&x<X1&&y>Y0&&y<Y1;
 animals(dt);view.herd=[];
 if(sim.L.herd)for(let q=0;q<sim.L.herd.n;q++){const gone=sim.G.herd!=null?sim.G.t-sim.G.herd:0,[x,y,go,a=q%2?0:3]=horseAt(q,gone);if(x>sim.M.w+2||y<-2)continue;const o=P(0,0),d=P(Math.cos(a),Math.sin(a));view.herd.push({x,y,q,go,gone,left:d[0]<o[0],p:P(x,y)})}
 emit(dt,on);drawWater(c,on);afloat(c,dt);drawShadows(c,{z:view.cam.z,ox:view.vw/2-view.cam.x*view.cam.z+sx,oy:view.vh/2-view.cam.y*view.cam.z+sy},on);
 if(!sim.G.yielded)for(const f of sim.G.foes)if(!f.down&&!(f.flee>0)&&(view.conesAll||view.watch===f.id||f.st==='att'))cone(c,f,view.watch===f.id);
 if(sim.G.routes>0&&sim.G.lines){c.setLineDash([3,7]);c.lineDashOffset=-view.clock*14;c.lineCap='round';for(const l of sim.G.lines){const f=foeById(l.id);if(!f||f.down)continue;c.beginPath();l.p.forEach((q,i)=>i?c.lineTo(...P(...q)):c.moveTo(...P(...q)));c.lineWidth=2.6;c.strokeStyle=f.ty==='o'?'#ffd75e':'#ff8a6a';c.globalAlpha=Math.min(.85,sim.G.routes/6);c.stroke()}c.setLineDash([]);c.globalAlpha=1}
 drawSong(c,on);drawPlans(c);
 for(const id of session.sel){const u=unit(id);if(!u||u.gone)continue;const p=P(u.x,u.y);c.beginPath();c.ellipse(p[0],p[1],15,7.5,0,0,7);c.lineWidth=2.4;c.strokeStyle='#fff';c.stroke();
  if(u.path.length&&!u.ord){c.beginPath();c.moveTo(...p);for(const q of u.path)c.lineTo(...P(q[0],q[1]));c.setLineDash([4,6]);c.lineWidth=1.6;c.strokeStyle='#ffffff99';c.stroke();c.setLineDash([])}
  if(session.mode&&ABI[session.mode].r>2){c.beginPath();c.ellipse(p[0],p[1],ABI[session.mode].r*TW*1.414,ABI[session.mode].r*TH*1.414,0,0,7);c.setLineDash([8,6]);c.lineWidth=2;c.strokeStyle='#8fc1dc';c.stroke();c.setLineDash([])}}
 if(sim.G.objs.raft){const p=sim.G.objs.raft.done?P(10.6,19.4):P(6.9,17.5);p[1]+=Math.sin(view.clock*1.5)*1.8;p[0]+=Math.sin(view.clock*.8)*1.5;poly(c,[[p[0]-44,p[1]],[p[0],p[1]-22],[p[0]+44,p[1]],[p[0],p[1]+22]],'#8a6238','#4d3320');for(let q=-3;q<4;q++)line(c,p[0]-30+q*3,p[1]+q*5-4,p[0]+30+q*3,p[1]+q*5-4,1.4,'#5f4226')}
 // depth-sorted objects
 const st=sim.M.st,bk={},add=(e,draw)=>{const b=viewBox(e.x,e.y,.2);let q=st.length-1;for(;q>=0;q--){const s=st[q];if(Math.abs(s.x0-e.x)<9&&Math.abs(s.y0-e.y)<9&&behind(s,b))break}(bk[q+1]??=[]).push([b.X0+b.Y0,draw])};
 for(const f of sim.G.foes)if(!f.carried)add(f,()=>{const p=P(f.x,f.y);man(c,f,lookOf(f),p)});
 for(const u of sim.G.units)if(!u.gone&&(u.hp>0||!u.npc))add(u,()=>drawUnit(c,u));
 for(const k of sim.G.kegs)add(k,()=>{const p=P(k.x+.2,k.y);barrel(c,p[0],p[1]);oval(c,p[0]+3+Math.random()*2,p[1]-19-Math.random()*3,3,3,Math.random()<.5?'#ffd75e':'#ff7a2e')});
 if(sim.G.objs.free&&!sim.G.objs.free.done)add({x:30.7,y:12.9},()=>{const p=P(30.9,12.9);rig(c,'m',p[0],p[1]-6,1.2,captive);captive.sw=Math.sin(view.clock)*.05;captive.held=.12+Math.max(0,Math.sin(view.clock*.6))*.12;line(c,p[0]-7,p[1]-24,p[0]+7,p[1]-24,2,'#e6cf94');line(c,p[0]-7,p[1]-20,p[0]+7,p[1]-20,2,'#e6cf94')});
 for(const d of sim.G.dogs)add(d,()=>dogArt(c,d,P(d.x,d.y)));
 for(const b of sim.G.loot)add(b,()=>lootArt(c,b));for(const h of sim.G.haz)add(h,()=>hazArt(c,h));
 for(const h of view.herd)add(h,()=>horse(c,h.p[0],h.p[1],['#8a5a34','#5b3a24','#c9b79a','#7a4527','#a87a4c'][h.q%5],h.go?view.clock*14+h.q:view.clock*1.1+h.q*2,h.go?h.left:h.q%2,h.go));
 for(const t of view.teros)if(t.z<=0)add(t,()=>tero(c,t));
 const movers=([...sim.G.units,...sim.G.foes] as any[]).filter(e=>!e.gone&&!e.carried&&tileOf(e)==='t');
 // What deserves an opening: heroes always; guards only if they are close to the chosen heroes or on to something; loot only within reach.
 const ghosts=[];{const lead=session.sel.map(unit).filter(u=>u&&!u.gone),close=(e,d)=>lead.some(u=>hyp(u.x-e.x,u.y-e.y)<d),who=[];
  for(const u of sim.G.units)if(!u.gone&&(u.hp>0||!u.npc))who.push([u,u.npc?46:50]);for(const f of sim.G.foes)if(!f.carried)who.push([f,!f.down&&(f.st==='att'||f.st==='sus'&&close(f,11)||(f.st==='srch'||f.st==='trk')&&close(f,11))||close(f,6)?34:0]);for(const b of sim.G.loot)if(b.items.length&&close(b,4))who.push([b,26]);for(const d of sim.G.dogs)if(d.st==='bark'||close(d,9))who.push([d,28]);
  const seen=who.map(([e,R])=>({e,R,p:P(e.x,e.y,e.items||e.down||e.hx!=null?6:20),b:viewBox(e.x,e.y,.2)})).filter(e=>on(e.p[0],e.p[1])),step=Math.min(1,dt*8);
  for(const s of st){const tree=s.k==='tree',big=s.k==='ombu';if(!s.poly&&!tree&&!big)continue;const m=P((s.x0+s.x1)/2,(s.y0+s.y1)/2);if(!on(m[0],m[1]))continue;const palm=sim.M.palm&&tree&&s.v!==3,
    hid=seen.filter(e=>behind(e.b,s)&&(s.poly?inside(s.poly,e.p[0],e.p[1]):big?hyp((e.p[0]-m[0])/72,(e.p[1]-m[1]+84)/44)<1:hyp((e.p[0]-m[0])/27,(e.p[1]-m[1]+(palm?80:46))/(palm?14:23))<1)),want=hid.filter(e=>e.R);
   if(s.poly&&s.k!=='wall'){if(want.length)s.holes=want.map(e=>[e.p[0],e.p[1],e.R]);s.op=(s.op||0)+((want.length?1:0)-(s.op||0))*step;for(const e of hid)if(!e.R&&!e.e.down)ghosts.push(e.e)}else s.al+=((want.length?.42:1)-s.al)*step}}
 for(let q=0;q<=st.length;q++){c.globalAlpha=1;if(bk[q])bk[q].sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());const s=st[q];if(!s)continue;const m=P((s.x0+s.x1)/2,(s.y0+s.y1)/2);if(!on(m[0],m[1]))continue;c.globalAlpha=s.al;
  if(s.k==='tree')putSkew(c,treeSp(s.v,sim.M.palm),...m,wind(s.x0,s.y0)*(sim.M.palm&&s.v!==3?.045:.026));else if(s.k==='ombu')putSkew(c,staticSp(s),...m,wind(s.x0,s.y0)*.011);else if(s.k==='flag')drawFlag(c,s);
  else if(s.k==='tall'){let k=wind(s.x0,s.y0)*.17;for(const e of movers){const dx=s.x0+.5-e.x,dy=s.y0+.5-e.y,d=hyp(dx,dy);if(d<1.15)k+=(P(s.x0+.5,s.y0+.5)[0]>=P(e.x,e.y)[0]?1:-1)*(1.15-d)*.42}putSkew(c,staticSp(s),...iso(s.X0,s.Y0),k,16)}
  else if(s.k==='fire'||s.k==='beacon'){const big=s.k==='beacon',lit=!big||beaconLit(),z=big?26:0;if(big){for(const d of[-9,9])line(c,m[0]+d,m[1]+4,m[0]+d*.4,m[1]-24,4,'#5c432c')}oval(c,m[0],m[1]-z,13,6,'#241a14');for(const a of[-9,9])line(c,m[0]-a,m[1]-z-3,m[0]+a,m[1]-z+2,4,'#5c3c22');if(lit)for(let k=0;k<5;k++){const h=(big?26:17)+Math.sin(view.clock*9+k*2)*5,x=m[0]+(k-2)*3.4;c.beginPath();c.moveTo(x-5,m[1]-z);c.quadraticCurveTo(x-3,m[1]-z-h*.6,x+Math.sin(view.clock*7+k)*3,m[1]-z-h);c.quadraticCurveTo(x+4,m[1]-z-h*.5,x+5,m[1]-z);c.fillStyle=k%2?'#ffd75e':'#ff8a32';c.fill()}else if(!sim.L.signal&&Math.random()<.1)view.parts.push({x:m[0],y:m[1]-z,vx:4,vy:-16,l:2,r:6,c:'#99999955'})}
  else{if(s.k==='bell')s.v=spent('bell')?1:0;else if(s.k==='arms'||s.k==='tar')s.v=ruined(s.k==='tar'?'alarm':'arms')?1:0;const sp=staticSp(s);if(sp){const p=iso(s.X0,s.Y0);if(s.op>.02&&s.holes)putCut(c,sp,p,s);else if(s.k==='tent')putSkew(c,sp,...p,Math.sin(view.clock*3.1+s.x0)*.012*wind(s.x0,s.y0),(s.Y1-s.Y0)*TH);else put(c,sp,...p)}}}
 // guards behind a house that do not matter yet: only a faint figure on the roof
 c.globalAlpha=.24;for(const f of new Set(ghosts))man(c,f,lookOf(f),P(f.x,f.y));c.globalAlpha=1;
 // heroes stay readable in tall grass
 c.globalAlpha=.32;for(const u of sim.G.units)if(!u.gone&&u.hp>0&&!u.npc&&covered(u))drawUnit(c,u);c.globalAlpha=1;
 // light
 const night0=!!sim.L.night,lc=view.lightC.getContext('2d'),[ar,ag,ab]=light();lc.setTransform(1,0,0,1,0,0);lc.globalCompositeOperation='source-over';lc.fillStyle=`rgb(${ar},${ag},${ab})`;lc.fillRect(0,0,view.lightC.width,view.lightC.height);if(view.quality>1&&!still.matches){const pf=puffSp('cloud','20,24,44'),W=(sim.M.w+sim.M.h)*TW+1400;for(let q=0;q<7;q++){const wx=((hash(q+3)*W+view.clock*(20+q*2))%W)-viewH()*TW-700,wy=hash(q*3.7)*(sim.M.w+sim.M.h)*TH,a=((wx-view.cam.x)*view.cam.z+view.vw/2)/4,b=((wy-view.cam.y)*view.cam.z+view.vh/2)/4,w=(560+q*70)*view.cam.z/4,h=w*.42;lc.globalAlpha=night0?.32:.3;lc.drawImage(pf.c,a-w/2,b-h/2,w,h);lc.drawImage(pf.c,a-w*.15,b-h*.75,w*.8,h*.9)}lc.globalAlpha=1}
 lc.globalCompositeOperation='lighter';
 const glow=(x,y,r,col)=>{const[a,b]=toScr(x,y,10);const R=r*TW*view.cam.z/4;if(a<-R*4||b<-R*4||a>view.vw+R*4||b>view.vh+R*4)return;const g=lc.createRadialGradient(a/4,b/4,0,a/4,b/4,R);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');lc.fillStyle=g;lc.fillRect(a/4-R,b/4-R,2*R,2*R)};
 const night=night0;if(night)for(const s of sim.M.st)if(s.k==='ranch'||s.k==='chapel')glow((s.x0+s.x1)/2,s.y1+.3,2.3+Math.sin(view.clock*5+s.x0)*.08,'rgba(255,160,80,.42)');for(const[x,y]of sim.M.fires)if(beaconLit()||!sim.M.st.some(s=>s.k==='beacon'&&s.x0===x-.5&&s.y0===y-.5))glow(x,y,night?6+Math.sin(view.clock*8+x)*.3:3+Math.sin(view.clock*8+x)*.2,night?'rgba(255,170,80,.75)':'rgba(255,150,70,.3)');
 if(sim.L.signal&&beaconLit())for(const s of sim.M.st)if(s.k==='beacon')glow(s.x0+.5,s.y0+.5,8+Math.sin(view.clock*8)*.4,'rgba(255,170,80,.85)');
 for(const[x,y]of wrecks())glow(x,y,4+Math.sin(view.clock*7)*.3,'rgba(255,140,60,.7)');
 for(const h of sim.G.haz)if(h.burn>0)glow(h.tx,h.ty2,6+Math.sin(view.clock*9)*.4,night?'rgba(255,150,70,.95)':'rgba(255,140,60,.45)');for(const u of sim.G.units)if(!u.gone)glow(u.x,u.y,2,night?'rgba(120,130,150,.5)':'rgba(60,60,60,.25)');for(const f of sim.G.foes)if(night&&!f.down)glow(f.x,f.y,1.8,'rgba(130,110,80,.4)');for(const p of view.parts)if(p.g)glow(p.wx,p.wy,p.g*p.l,'rgba(255,190,110,.9)');
 c.setTransform(view.dpr,0,0,view.dpr,0,0);c.globalCompositeOperation='multiply';c.drawImage(view.lightC,0,0,view.vw,view.vh);c.globalCompositeOperation='source-over';base();
 // particles and flying things
 view.parts=view.parts.filter(p=>(p.l-=dt)>0);for(const p of view.parts){if(p.g)continue;if(p.note){p.y-=dt*22;c.globalAlpha=Math.min(1,p.l);note(c,p.x+Math.sin(view.clock*3+p.x)*4,p.y,p.c);c.globalAlpha=1;continue}if(p.txt){p.y-=dt*16;c.font='700 14px "Alegreya Sans",sans-serif';c.textAlign='center';c.globalAlpha=Math.min(1,p.l*1.6);c.lineWidth=4;c.strokeStyle='#16211c';c.strokeText(p.txt,p.x,p.y);c.fillStyle=p.c;c.fillText(p.txt,p.x,p.y);c.globalAlpha=1;continue}if(p.fly){const k=1-p.l/p.L,x=p.x+(p.tx-p.x)*k,y=p.y+(p.ty-p.y)*k-Math.sin(k*PI)*14;if(p.fly==='c'){oval(c,x,y,2.6,1+Math.abs(Math.sin(view.clock*20))*1.8,'#e9c04b')}else if(p.fly==='a'){const a=Math.atan2(p.ty-p.y,p.tx-p.x);line(c,x,y,x-Math.cos(a)*16,y-Math.sin(a)*16,2,'#efe6d0')}else for(let q=0;q<3;q++){const a=view.clock*22+q*2.1;line(c,x,y,x+Math.cos(a)*10,y+Math.sin(a)*6,1.2,'#e6cf94');oval(c,x+Math.cos(a)*10,y+Math.sin(a)*6,3,3,'#4a3a2c')}continue}if(p.ln){c.globalAlpha=p.l*5;line(c,p.x,p.y,p.tx,p.ty,1.4,'#fff2c8');c.globalAlpha=1;continue}if(p.ring){const k=1-p.l/p.L;c.globalAlpha=(1-k)*.7;c.beginPath();c.ellipse(p.x,p.y,7+k*20,3.5+k*10,0,0,7);c.lineWidth=1.4;c.strokeStyle='#eaf5ee';c.stroke();c.globalAlpha=1;continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.r=Math.max(.3,p.r+dt*(p.gr??9));c.globalAlpha=Math.min(1,p.l)*(p.a??1);oval(c,p.x,p.y,p.r,p.r*.8,p.c);c.globalAlpha=1}
 drawClouds(c,on);
 // whoever is inside the smoke stays readable for the player
 if(sim.G.smoke?.length){c.globalAlpha=.6;for(const u of sim.G.units)if(!u.gone&&u.hp>0&&!u.npc&&smoky(u.x,u.y))drawUnit(c,u);c.globalAlpha=1}
 sky(c,on);
 // low mist over the creek at dawn, thinner elsewhere
 if(view.quality>1&&!still.matches&&sim.L.mist){const[mx,mw,ma]=sim.L.mist;const pf=puffSp('mist','236,232,240');for(let q=0;q<16;q++){const x=mx+hash(q)*mw,y=(hash(q*2.1)*sim.M.h+view.clock*.22)%sim.M.h,p=P(x,y);if(!on(p[0],p[1]))continue;const w=330+hash(q*4)*260;c.globalAlpha=ma*Math.sin(y/sim.M.h*PI);c.drawImage(pf.c,p[0]-w/2+Math.sin(view.clock*.2+q)*40,p[1]-w*.17,w,w*.32)}c.globalAlpha=1}
 view.pings=view.pings.filter(p=>(p.l-=dt)>0);for(const p of view.pings){const q=P(p.x,p.y),k=1-p.l/.5;if(k<0)continue;c.beginPath();c.ellipse(q[0],q[1],6+k*(p.r||16),3+k*(p.r||16)/2,0,0,7);c.lineWidth=2;c.globalAlpha=1-k;c.strokeStyle=p.c||'#fff';c.stroke();c.globalAlpha=1}
 drawMarks(c,on);planMarks(c);
 if(sim.G.swarm){const p=P(sim.G.swarm.x,sim.G.swarm.y,22);for(let q=0;q<46;q++){const a=view.clock*(2.2+hash(q)*3)+q,d=12+hash(q*3)*86;oval(c,p[0]+Math.cos(a)*d,p[1]+Math.sin(a*1.4)*d*.42,1.5,1.2,q%3?'#2b2010':'#e0b030')}}
 // objective markers
 c.textAlign='center';c.font='700 14px "Alegreya Sans",sans-serif';const open=sim.L.objs.filter(o=>!o.exit&&!sim.G.objs[o.id].done);
 songSpots(c,on);
 for(const o of open){const at=spot(o);if(!at)continue;c.globalAlpha=ready(o)?1:.45;const p=P(at.x,at.y),b=Math.sin(view.clock*3)*3-('route' in at?84:o.prop==='bell'?104:52);poly(c,[[p[0],p[1]+b+10],[p[0]-8,p[1]+b],[p[0],p[1]+b-10],[p[0]+8,p[1]+b]],'#8fc1dc','#16211c');c.beginPath();c.ellipse(p[0],p[1],22,11,0,0,7);c.lineWidth=2;c.strokeStyle='#8fc1dc';c.stroke();c.globalAlpha=1}
 if(!open.length){const p=P(sim.L.exit[0]+sim.L.exit[2]/2,sim.L.exit[1]+sim.L.exit[3]/2),b=Math.sin(view.clock*3)*4-40;poly(c,[[p[0],p[1]+b+14],[p[0]-11,p[1]+b],[p[0],p[1]+b-14],[p[0]+11,p[1]+b]],'#fff','#16211c')}
 // tutorial arrow over the thing the hint is about
 if(tutShown()&&TU.cur.c?.x){const e=TU.cur.c,p=P(e.x,e.y,e.hp===undefined&&e.route&&!e.down?66:34),b=Math.abs(Math.sin(view.clock*4))*-7;poly(c,[[p[0]-6,p[1]+b-20],[p[0]+6,p[1]+b-20],[p[0]+6,p[1]+b-9],[p[0]+13,p[1]+b-9],[p[0],p[1]+b+4],[p[0]-13,p[1]+b-9],[p[0]-6,p[1]+b-9]],'#ffd27a','#16211c')}
 // status glyphs over heads
 const pip=(x,y,k,col)=>{c.fillStyle='#16211ccc';c.fillRect(x-14,y,28,5);c.fillStyle=col;c.fillRect(x-13,y+1,26*k,3)};
 if(!sim.G.yielded)for(const d of sim.G.dogs){const p=P(d.x,d.y,32);if(!on(...p))continue;if(d.st==='eat')pip(p[0],p[1],d.t/30,'#c4684a');else if(d.st==='bark'){c.font='700 22px "Alegreya Sans",sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#16211c';c.strokeText('!',p[0],p[1]);c.fillStyle='#ff5a46';c.fillText('!',p[0],p[1])}else if(d.met>.03)pip(p[0],p[1],d.met,'#ffb040')}
 for(const f of sim.G.foes){if(f.carried)continue;const p=P(f.x,f.y,54);if(!on(...p))continue;if(f.down&&f.loot.length)twinkle(c,p[0]+6,p[1]+36,f.x*5);if(f.down==='bolas'||f.down==='sleep'||f.down==='out')pip(p[0],p[1]+28,f.dt/{sleep:40,bolas:16,out:90}[f.down],'#8fc1dc');else if(!f.down&&f.tune)note(c,p[0]-3,p[1]+(still.matches?0:Math.sin(view.clock*4+f.x)*2),'#ffd68a',1.2);else if(!f.down){if(f.st==='att'||f.mark>0||f.st==='sus'||f.st==='srch'||f.st==='trk'){c.font='700 24px "Alegreya Sans",sans-serif';c.lineWidth=4;c.strokeStyle='#16211c';const s=f.st==='att'?'!':'?';c.strokeText(s,p[0],p[1]);c.fillStyle=f.st==='att'?'#ff5a46':'#ffd75e';c.fillText(s,p[0],p[1])}else if(f.met>.03)pip(p[0],p[1],f.met,'#ffb040')}}
 for(const u of sim.G.units){if(!u.gone&&(u.disg>0||u.fast>0)){const p=P(u.x,u.y,-9),d=u.disg>0;pip(p[0],p[1],d?u.disg/45:u.fast/30,d?'#5b86cc':'#7fae55')}if(u.song>0){const p=P(u.x,u.y,60);pip(p[0],p[1],u.song/SONG.t,'#ffd68a')}if(u.act&&u.act.d>.5){const p=P(u.x,u.y,54);pip(p[0],p[1],1-u.act.t/u.act.d,'#fff')}if(u.k==='cart'&&!u.gone&&u.hp<6){const p=P(u.x,u.y,62);pip(p[0],p[1],u.hp/6,'#d63a2e')}}
 for(const k of sim.G.kegs){const p=P(k.x,k.y,34);c.font='700 18px "Alegreya Sans",sans-serif';c.lineWidth=4;c.strokeStyle='#16211c';c.strokeText(String(Math.ceil(k.t)),...p);c.fillStyle='#fff';c.fillText(String(Math.ceil(k.t)),...p);if(k.cut>0)pip(p[0],p[1]+5,k.cut/FUSE.cut,'#ff5a46')}
 c.setTransform(view.dpr,0,0,view.dpr,0,0);if(sim.G.alarm>0){c.lineWidth=8;c.strokeStyle=`rgba(214,58,46,${.35+.3*Math.sin(view.clock*6)})`;c.strokeRect(0,0,view.vw,view.vh)}if((session.paused||session.planning)&&!sim.G.over){if(session.planning){c.fillStyle='#1b3a5a2e';c.fillRect(0,0,view.vw,view.vh)}c.lineWidth=6;c.strokeStyle='#8fc1dc99';c.strokeRect(0,0,view.vw,view.vh)}
 if(view.spin){view.spin.t-=dt;const k=Math.max(0,view.spin.t/.32);c.save();c.globalAlpha=k*k;c.translate(view.vw/2,view.vh/2);c.rotate((1-k)*.5*view.spin.d);c.scale(1+(1-k)*.12,1+(1-k)*.12);c.drawImage(snap,-view.vw/2,-view.vh/2,view.vw,view.vh);c.restore();if(view.spin.t<=0)view.spin=null}
 drawMini()}
