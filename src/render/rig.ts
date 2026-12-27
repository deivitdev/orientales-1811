/** The articulated figure of a person in motion. */
import type { Point } from '../sim/types';
import { PI, ease, lerp, mix3 } from '../core/math';
import { AN, newAnim } from './anim';
import { line, oval, poly, shade } from './canvas';
import { LOOK, bowArt, guitarArt, headArt, ponchoArt, torsoArt } from './figures';
import { limb, stride } from './limbs';
import { barrel } from './props';
import { view } from './state';
import { viewAng } from '../sim/projection';

export function rig(c,k,x,y,ang,a){const o=LOOK[k],dx=(Math.cos(ang+=viewAng())-Math.sin(ang))/1.4142,Y=(Math.cos(ang)+Math.sin(ang))/2.8284,X=Math.abs(dx),back=Y<-.16,t=view.clock+a.seed,TAU=2*PI;
 c.save();c.translate(x,y);const lie=a.dn>0?ease(Math.min(1,a.dn*1.15)):0,flat=Math.max(lie,a.low);
 if(a.wet<.5)oval(c,lie*2,0,9+flat*7,4.5+flat*1.5,'#0004');if(dx<0)c.scale(-1,1);
 const live=a.how==='tied'||a.how==='bolas',wr=lie>=1&&live?Math.sin(t*(a.how==='bolas'?9:5))*Math.max(0,Math.sin(t*.9))*(a.how==='bolas'?1:.6):0,knock=lie>0&&lie<1?Math.sin(lie*PI):0;
 if(lie>0){c.translate(-17*lie,2*lie-knock*3);c.rotate(1.45*lie+wr*.05);if(a.how==='sleep'&&lie>=1)c.scale(1+Math.sin(t*1.7)*.03,1)}
 if(a.wet>.5){c.beginPath();c.rect(-34,-64,68,63);c.clip();c.translate(0,15+Math.sin(t*2.6)*1.2)}
 const up=1-lie,mv=a.mv*up,run=a.run*mv,low=a.low*up,kn=a.kneel*up,wet=a.wet,idle=(1-mv)*up,held=a.held*up,cyc=a.ph*TAU;
 // pelvis and spine
 const bob=mv*(1-low)*(Math.cos(cyc*2)*-(.8+run*1.6)+run*1.2),hop=Math.sin(Math.min(1,a.hop)*PI)*3*up;
 const hz0=13.4-kn*5.8-low*5.4-mv*.5-a.carry*1.4*up-held*.8-a.grip*1.4+bob+hop+idle*Math.sin(t*2)*.12;
 let th=mv*.07+run*.27+low*1.17+kn*.42+a.carry*.42*up+a.grip*.3+a.port*.1*up+a.keg*-.12+wet*mv*.7-a.hurt*.4*up-a.kick*.16+held*(-.2+Math.sin(t*19)*.12)+a.work*(1-kn)*.12;
 const root=-low*5,P3=(...[p,b,z]: number[]): Point=>[p*X+b*2*Y,p*Y-b*X*.5-z],th2=th*Math.max(.18,X),sq=1-(1-X)*(1-Math.cos(Math.min(1.35,th)))*.8;
 const sway=mv*Math.sin(cyc)*.5,H=P3(root,sway,hz0),sA=root+Math.sin(th)*12.4,sZ=hz0+Math.cos(th)*12.4+idle*(1-low)*Math.sin(t*2)*.35,cs=Math.cos(th2),sn=Math.sin(th2),loc=(u,v)=>{v=(v+13.4)*sq;return[H[0]+u*cs-v*sn,H[1]+u*sn+v*cs]};
 // legs
 const R=mv*(5.2+run*3.6),st=.62-run*.24,leg=(p,b,pose)=>{let[f,z]=stride(p,R,st,1.6+mv*1.4+run*4.5);let v=[f+(1-mv)*pose*.9,b,z+1.6];if(run>.05)v[2]+=run*Math.max(0,-f)*.3;const q=stride(p,mv*3.6,.6,1.4);v=mix3(v,[root-9.5+q[0],b,1.4+q[1]*.5],low);v=mix3(v,[pose>0?5:-6,b,pose>0?1.6:1.2],kn);if(wet>.1)v=mix3(v,[-3+Math.sin(cyc*1+pose*1.6)*4,b,3],wet);if(lie>0)v=mix3(v,[pose*1.2+wr*2+(live?2.5:0),b*(live?.4:1.3),2+(live?1.5+wr:0)],lie);return v};
 const fN=leg(a.ph,-2.1,1),fF=leg(a.ph+.5,2.1,-1),boot=o.bow?shade(o.skin,-.2):'#241a14',drawLeg=(f,b,dark)=>{const h=P3(root,b*.75,hz0+.4),e=limb(c,h,P3(...f),6.6,6.5,-1,dark?4:4.3,shade(o.leg,dark?-.26:-.04),shade(o.leg,dark?-.32:-.1),X),tip=P3(f[0]+2.6,f[1],Math.max(1,f[2]-.7-(f[2]>2.4?1.2:0)));line(c,e[0],e[1],tip[0],tip[1],3.2,boot)};
 // hands, as (forward, sideways, height)
 const beat=Math.cos(cyc),wk=Math.sin(t*13),swing=(sg)=>{const f=-sg*beat*mv*(3.6+run*3.6);let h=[sA*.75+f+run*2.4+.8,-sg*4.7,sZ-10.8+run*4.6+Math.abs(f)*.22];h=mix3(h,[sA+1.5+stride(a.ph+(sg>0?.5:0),mv*4,.6,1)[0],-sg*3.4,.8+stride(a.ph+(sg>0?.5:0),1,.6,2.2)[1]*mv],low);
  if(wet>.05){const w=t*(2.2+mv*4)+(sg>0?0:PI);h=mix3(h,[4+Math.cos(w)*(5+mv*4),-sg*(5-mv),sZ-7+Math.sin(w)*(2+mv*8)],wet)}
  h=mix3(h,[sA+5.5+(sg>0?wk:-wk)*1.5,-sg*2.2,kn>.4?4.5+(sg>0?-wk:wk)*1.2:sZ-6],a.work*up);h=mix3(h,[7.5,-sg*4,sZ-9.5],a.keg*up);h=mix3(h,[8+wk*.7,-sg*3,sZ-1.5+(sg>0?wk:-wk)*.6],a.grip);
  h=mix3(h,[3+Math.sin(t*17+sg),-sg*4.4,sZ+1+Math.cos(t*15)*1.4],held);if(sg>0)h=mix3(h,[6.5+Math.sin(t*2.6)*2,-5,sZ-5+Math.sin(t*3.4)*2.6],a.talk*up);
  if(lie>0)h=mix3(h,live?[-4,-sg*1.6,sZ-9]:a.how==='sleep'?[4,-sg*2,sZ-3]:[sg*3,-sg*8,sZ+(sg>0?5:-7)],lie);return h};
 let hN=swing(1),hF=swing(-1),gun=null;
 if(a.spin>.02)hN=mix3(hN,[1+Math.cos(t*15)*1.5,-4,sZ+9],a.spin*up);
 if(a.carry>.02)hN=mix3(hN,[sA+4,-4,sZ+1.5],a.carry*up);
 if(o.guitar&&a.play>.02){hN=mix3(hN,[3.6,-3,sZ-10.6+Math.sin(t*9)*1.3],a.play*up);hF=mix3(hF,[13+Math.sin(t*2.3)*1.4,1.5,sZ-5.4],a.play*up)}
 if(o.bow){hF=mix3(hF,[11,1,sZ-1.5],a.bow*up);hN=mix3(hN,[10-a.bow*a.prog*10,-1,sZ-1.2],a.bow*up)}
 if(o.gun&&lie<.6&&a.wet<.5){ // butt and muzzle, blended between carry positions
  let b0=[sA*.7+4.4-beat*mv*.8,-3,sZ-11.5],m0=[sA-5.5-beat*mv*.8,-3,sZ+12.5+bob*.3];const free=1-Math.max(low,a.work,a.keg,a.grip,held);b0=mix3(b0,[sA-6,-1,sZ+1],low);m0=mix3(m0,[sA+15,-1,sZ+4.5],low);
  b0=mix3(b0,[sA*.8+3,-4.6,sZ-14],a.port);m0=mix3(m0,[sA+7,4.6,sZ+7],a.port);b0=mix3(b0,[7.5,0,2],a.load);m0=mix3(m0,[6.5,0,27],a.load);const kick=a.kick*4;b0=mix3(b0,[sA-1-kick,-1.6,sZ-2.6],a.aim);m0=mix3(m0,[sA+22-kick,-.6,sZ-1+a.kick*5],a.aim);
  const g=q=>mix3(b0,m0,q),w=free*up;hN=mix3(hN,g(.08),w*(1-a.load));hF=mix3(hF,g(.5),w*Math.max(a.port,a.aim,a.load));if(a.load>.05)hN=mix3(hN,[7.5,-1,25+Math.sin(t*8)*5],a.load*w);gun=[b0,m0]}
 if(o.sword)hN=mix3(hN,[13-a.kick*4,-2,sZ-.5+a.kick*4],a.aim*up);
 const sl=o.shawl?o.skin:o.poncho?'#e8dfc8':o.bow?o.skin:o.coat,arm=(h,b,dark)=>{const s0=loc(b*2*Y*.95+(dark?.6:-.2),-25.4),e=limb(c,s0,P3(...h),6.2,6.4,1,dark?2.9:3.2,shade(sl,dark?-.3:-.06),shade(sl,dark?-.34:-.12),X);oval(c,e[0],e[1],1.7,1.7,shade(o.skin,dark?-.18:0));return e};
 const drawGun=()=>{if(!gun)return;const p=P3(...gun[0]),q=P3(...gun[1]),m=[lerp(p[0],q[0],.72),lerp(p[1],q[1],.72)];line(c,p[0],p[1],m[0],m[1],2,'#5b3820');line(c,m[0],m[1],q[0],q[1],1.3,'#c6ccd0');if(a.load>.5){const r0=P3(7.5,-1,20+Math.sin(t*8)*5),r1=P3(7.5,-1,32+Math.sin(t*8)*5);line(c,r0[0],r0[1],r1[0],r1[1],.8,'#d9d3c4')}};
 const body=()=>{if(o.skirt){const w=loc(-4,-17),v=loc(4,-17),A=P3(...fN),B=P3(...fF),l=Math.min(A[0],B[0])-4.4+a.sw*2.4,rr=Math.max(A[0],B[0])+4.4+a.sw,yb=lie>0||kn>.3?Math.max(A[1],B[1]):-1-mv*.5;c.beginPath();c.moveTo(...w);c.quadraticCurveTo(w[0]-1.6,(w[1]+yb)/2,l,yb);c.quadraticCurveTo((l+rr)/2,yb+1.6,rr,yb);c.quadraticCurveTo(v[0]+1.6,(v[1]+yb)/2,...v);c.closePath();c.fillStyle=o.skirt;c.fill();poly(c,[w,[w[0]+3,w[1]],[lerp(l,rr,.32),yb+.6],[l,yb]],shade(o.skirt,-.25));line(c,lerp(l,rr,.62),yb,v[0]-2,v[1]+2,.9,shade(o.skirt,-.18))}
  c.save();c.translate(H[0],H[1]);c.rotate(th2);c.scale(1-(1-X)*.04,sq);c.translate(0,13.4);torsoArt(c,o,back,a.sw);if(o.poncho&&!back&&Math.max(a.grip,a.work,a.spin,a.carry)<.2&&low<.4)ponchoArt(c,o,a.sw);else if(o.poncho)ponchoArt(c,o,a.sw);c.restore()};
 const head=()=>{const look=idle*(1-low)*Math.sin(t*.7)*Math.max(0,Math.sin(t*.23))*.12,n=loc(0,-28);c.save();c.translate(...n);c.rotate(th2*.14+look+a.hurt*-.3*up+wr*.1+(a.aim*.06)-low*X*.12);c.translate(look*9*(X<.6?1:0),28);headArt(c,o,back,0,a.sw,X);c.restore()};
 const drawBow=()=>{if(!o.bow||lie>.5||wet>.5)return;const h=P3(...hF),e=a.bow;if(e>.3&&(a.item==='arrow'||a.item==='smoke')){const n=P3(...hN),d=P3(1,0,0),rot=Math.atan2(d[1],d[0]);bowArt(c,h[0]+1,h[1],rot,Math.max(0,h[0]+4-n[0]));line(c,n[0],n[1],n[0]+15*Math.cos(rot),n[1]+15*Math.sin(rot),1,'#efe6d0')}else bowArt(c,h[0]-1,h[1]-1,low>.5?1.4:.15+beat*mv*.12,0)};
 // far side first; from behind, whatever the hands hold is hidden by the back
 if(!o.skirt||lie>.4)drawLeg(fF,2.1,1);else drawLeg(fF,2.1,1);
 const front=Math.max(a.port,a.aim,a.load,a.work,a.keg,a.bow,a.grip,a.play)>.4,strung=o.guitar&&a.play>.4&&lie<.5;
 const drawGuitar=()=>{const p=P3(3.4,-1,sZ-10.4);guitarArt(c,p[0]+(1-X)*1.5,p[1],-.36+Math.sin(t*4.5)*.03)};
 if(back){arm(hF,3.8,1);if(front){drawGun();if(strung)drawGuitar();arm(hN,-3.8,0)}drawBow()}else arm(hF,3.8,1);
 if(o.sword&&!(lie>.5)){const p=loc(-3,-14.5),w=a.sw*4;line(c,p[0],p[1],p[0]-6+w,p[1]+11-Math.abs(w)*.6,1.6,'#c6ccd0');oval(c,p[0],p[1],1.4,1.4,'#e9c04b')}
 drawLeg(fN,-2.1,0);if(o.gun&&!back&&!front&&low<.5&&a.wet<.5&&X<.35)drawGun();
 if(o.guitar&&!strung&&!back&&lie<.5&&wet<.5){const p=loc(-6,-22);guitarArt(c,p[0],p[1],-1.05+th2*.8)}
 body();head();
 if(o.guitar&&!strung&&back&&lie<.5&&wet<.5){const p=loc(-2,-20);guitarArt(c,p[0],p[1],-1.2+th2*.8)}
 if(!back){if(a.keg>.3&&lie<.1){const q=P3(9,0,sZ-15.5);barrel(c,q[0],q[1])}if(!(X<.35&&!front&&low<.5))drawGun();drawBow();if(strung){drawGuitar();arm(hF,3.8,1)}
  if(front&&!o.poncho&&o.gun)arm(hF,3.8,1)}
 if(!(back&&front)){if(back)drawGun();if(!o.poncho||Math.max(a.grip,a.work,a.spin,a.carry,low,wet)>.2)arm(hN,-3.8,0)}
 if(o.poncho&&a.grip>.2)arm(hF,3.8,1);
 // things in the hand
 const hn=P3(...hN);if(a.spin>.3)for(let q=0;q<3;q++){const g=t*15+q*2.1,u=[hn[0]+Math.cos(g)*13,hn[1]-3+Math.sin(g)*4.6];line(c,hn[0],hn[1],u[0],u[1],1,'#e6cf94');oval(c,u[0],u[1],2.6,2.6,'#4a3a2c')}
 if(a.item==='drug'){line(c,hn[0]+1,hn[1]+1,hn[0]+3,hn[1]-6,3,'#5c7a4a')}if(a.item==='heal'){oval(c,hn[0]+1,hn[1]-2,3,1.6,'#7fae55');oval(c,hn[0]+3,hn[1]-4,2.4,1.4,'#5f8d3f')}if(a.item==='tie'&&kn>.3)line(c,hn[0],hn[1],...P3(...hF),1.6,'#e6cf94');
 if(o.sword&&a.aim>.3){const q=P3(hN[0]+7,hN[1],hN[2]+a.kick*3);line(c,hn[0],hn[1],q[0],q[1],1.8,'#7a7f86')}
 if(live&&lie>.5)for(const q of[-21,-17])line(c,-6,q,6,q,1.8,'#e6cf94');if(live&&lie>.5)line(c,-4.5,-6.5,5,-6.5,1.8,'#e6cf94');
 c.restore();return{sh:[x+(dx<0?-1:1)*loc(-1,-27)[0],y+loc(-1,-27)[1]],f:dx<0?-1:1}}
export function man(c,e,k,p){const a=AN.get(e.id);return a?rig(c,k,p[0],p[1],e.ang,a):null}
export const captive=newAnim({seed:2});
