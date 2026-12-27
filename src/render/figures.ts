/** People drawn at rest: clothes, hats and portraits. */
import type { Ctx } from './canvas';
import { PI } from '../core/math';
import { line, oval, poly, shade } from './canvas';

export const LOOK={
 h_gay:{leg:'#ece6d8',coat:'#2c4a86',skin:'#dfae8a',hair:'#8d8478',hat:'bicorne',face:'#c4322b',gold:1,sword:1,side:1},
 h_pos:{leg:'#ece6d8',coat:'#1a2750',skin:'#e6b795',hair:'#c4bdb0',hat:'bicorne',face:'#e9e2d0',gold:1,sword:1},
 h_ros:{leg:'#cfc6ae',coat:'#35588f',skin:'#d9a27c',hair:'#3a2418',hat:'shako',face:'#e2b63a',belt:1,sword:1},
 h_man:{leg:'#cbb88f',coat:'#39452f',stripe:'#c9a44a',skin:'#c48a62',hair:'#1d120e',hat:'gaucho',poncho:1,sword:1,side:1},
 g:{leg:'#e8dfc8',coat:'#a5342a',stripe:'#e8cf9a',skin:'#c98f66',hair:'#2b1a12',hat:'gaucho',poncho:1},
 n:{leg:'#9b6b40',coat:'#a9683f',skin:'#a9683f',hair:'#17110e',hat:'band',cloak:'#8a6238',bow:1},
 s:{leg:'#24527a',coat:'#f0e8d8',skin:'#d29a72',hair:'#1d120e',hat:'braid',skirt:'#2a608f',shawl:'#c23a30'},
 j:{leg:'#5c4a38',coat:'#ece2c8',skin:'#5a3521',hair:'#120c0a',hat:'kerchief',strap:'#6b4425',gun:1},
 z:{leg:'#3f4657',coat:'#85417a',skin:'#c08a62',hair:'#241610',hat:'gaucho',scarf:'#efe6d0',guitar:1},
 m:{leg:'#7b6a52',coat:'#5f7f8f',skin:'#cf9870',hair:'#4a2c1a',hat:'none'},
 es:{leg:'#ece6d8',coat:'#2c4a86',skin:'#e0ab86',hair:'#4a3020',hat:'shako',face:'#c4322b',belt:1,gun:1},
 eo:{leg:'#ece6d8',coat:'#2c4a86',skin:'#e0ab86',hair:'#4a3020',hat:'bicorne',face:'#c4322b',gold:1,sword:1},
 h_jar:{leg:'#ece6d8',coat:'#1f3d2e',skin:'#d9a884',hair:'#6d6258',hat:'bicorne',face:'#e2b63a',gold:1,sword:1,side:1},
 h_com:{leg:'#ece6d8',coat:'#24503a',skin:'#d2a07c',hair:'#33241c',hat:'bicorne',face:'#e9e2d0',gold:1,sword:1},
 scout:{leg:'#7b6a52',coat:'#4f7ea6',skin:'#b9805a',hair:'#1d120e',hat:'gaucho',strap:'#efe6d0'},
 bs:{leg:'#ece6d8',coat:'#2f6247',skin:'#cf9a74',hair:'#2b1a12',hat:'shako',face:'#e2b63a',belt:1,gun:1},
 bo:{leg:'#ece6d8',coat:'#234a37',skin:'#d7a57f',hair:'#33241c',hat:'bicorne',face:'#e2b63a',gold:1,sword:1},
 ps:{leg:'#d9cba8',coat:'#6b4629',skin:'#dba67f',hair:'#3a2418',hat:'shako',face:'#e2b63a',belt:1,gun:1},
 po:{leg:'#ece6d8',coat:'#4c2f1e',skin:'#dba67f',hair:'#3a2418',hat:'bicorne',face:'#e2b63a',gold:1,sword:1}};
// Clothes above the waist, pelvis at y=-13. sw is the cloth swing (-1..1), driven by speed
export function torsoArt(c,o,back,sw=0){
 if(o.cloak)poly(c,[[-5,-28],[4,-28],[4+sw,-11],[-8+sw*4,-9]],o.cloak);
 c.beginPath();c.moveTo(-5,-13);c.lineTo(-5.4,-25);c.quadraticCurveTo(-4,-28.5,0,-28.5);c.quadraticCurveTo(4.6,-28.5,5.2,-25);c.lineTo(4.8,-13);c.closePath();c.fillStyle=o.coat;c.fill();
 poly(c,[[-5,-13],[-5.4,-25],[-3,-28],[-1.6,-13]],shade(o.coat,-.25));
 if(o.face&&!back)poly(c,[[.5,-28],[4.4,-27],[2.6,-15],[1,-15]],o.face);
 if(o.face)poly(c,[[-5,-14],[-1,-14],[-2+sw*2,-8],[-6.4+sw*4,-8.6]],shade(o.coat,-.32)); // coat tails
 if(o.belt){line(c,-4,-26,4,-15,1.6,'#f4f0e4');line(c,4,-26,-4,-15,1.6,'#f4f0e4')}
 if(o.strap)line(c,-4,-27,4,-15,2,o.strap);
 if(o.gold){oval(c,-5,-26.5,2.3,1.3,'#e9c04b');oval(c,5,-26.5,2.3,1.3,'#e9c04b');line(c,-5,-14.5,5,-14.5,2.2,'#c4322b')}
 if(o.scarf){if(!back)poly(c,[[-1.4,-28],[3.6,-28],[3,-13.4],[.2,-13.4]],'#d9cdb0');poly(c,[[-3.6,-28.6],[3.8,-28.6],[4.4,-26],[1.4,-23.6],[-3.4,-26.4]],o.scarf)}
 if(o.shawl)poly(c,[[-6,-27],[0,-29.5],[6,-27],[3,-20],[-7+sw*3,-18]],o.shawl)}
export function ponchoArt(c,o,sw=0){const h=sw*3;poly(c,[[-3,-28.5],[3,-28.5],[9+h*.5,-13+Math.abs(sw)],[h*.8,-9.5],[-9+h,-13-Math.abs(sw)*1.5]],o.coat);poly(c,[[-3,-28.5],[-1,-28.5],[-3+h*.8,-11],[-9+h,-13-Math.abs(sw)*1.5]],shade(o.coat,-.3));line(c,4.4,-26,7+h*.5,-13.2,1.3,o.stripe);line(c,-1.4,-27,-2.6+h*.8,-11,1.3,shade(o.stripe,-.25))}
export function headArt(c,o,back,mini,sw=0,X=1){
 line(c,0,-28,0,-31,3,shade(o.skin,-.2));oval(c,.4,-33.4,4,4.5,o.skin);
 if(back)oval(c,0,-34,4.2,4.5,o.hair);else{c.beginPath();if(X>.45)c.arc(0,-34,4.4,PI*.75,PI*1.75);else c.arc(.2,-34.4,4.5,PI*.98,PI*2.02);c.fillStyle=o.hair;c.fill();oval(c,1.2+1.4*X,-33.4,.6,.8,'#1a100c');if(X<.62)oval(c,-1.6+2*X,-33.4,.6,.8,'#1a100c');if(mini)line(c,1.6,-31,3.2,-31.1,.5,shade(o.skin,-.45))}
 if(o.side&&!back)oval(c,-1.6+2*(1-X),-31.8,1.2,2.6,o.hair);
 switch(o.hat){
  case'gaucho':oval(c,0,-37,7,2.2,'#2e241d');poly(c,[[-3.6,-37],[-3,-42],[3,-42],[3.8,-37]],'#3b2f26');line(c,-3.6,-38,3.7,-38,1.2,o.coat);break;
  case'band':poly(c,[[-4.6,-36],[-6+sw*4,-27-Math.abs(sw)*2],[-2+sw*3,-28],[-2.6,-36]],o.hair);line(c,-4,-36,4.2,-36,1.7,'#d8c9a0');line(c,-2.6,-37,-4.6+sw*2,-44,1.5,'#efe9da');break;
  case'braid':c.beginPath();c.arc(0,-34.6,4.8,PI*.9,PI*1.95);c.fillStyle=o.hair;c.fill();c.beginPath();c.moveTo(-4,-33);c.quadraticCurveTo(-6+sw,-28,-5.6+sw*8,-21-Math.abs(sw)*3);c.lineWidth=2.6;c.lineCap='round';c.strokeStyle=o.hair;c.stroke();break;
  case'kerchief':c.beginPath();c.arc(.3,-35,4.8,PI*.95,PI*2.05);c.fillStyle='#c23a30';c.fill();line(c,-4,-35,-7.4+sw*2,-32-Math.abs(sw)*3,2,'#a32c24');break;
  case'shako':poly(c,[[-4.2,-36],[-4.8,-44],[4.8,-44],[4.4,-36]],'#1d1c20');line(c,2,-35.8,6,-35.4,1.5,'#1d1c20');oval(c,1.8,-40,1.3,1.6,o.face);line(c,1.8,-44,1.8+sw,-47,2,o.face);break;
  case'bicorne':c.beginPath();c.moveTo(-8.6,-36);c.quadraticCurveTo(0,-47,8.6,-36);c.quadraticCurveTo(0,-38.6,-8.6,-36);c.fillStyle='#1d1c20';c.fill();line(c,1.6,-37.6,3,-41,1.6,'#e9c04b')}}
// Static figure for the poster and portraits: feet at the origin, about 38px tall, facing right
export function figure(c: Ctx,k: string,back: boolean|number,ph: number,mv: boolean|number,mini?: boolean|number){const o=LOOK[k],s=mv?Math.sin(ph)*4:0;
 if(o.skirt){poly(c,[[-4,-17],[4,-17],[8+s*.3,-1],[-8+s*.3,-1]],o.skirt);poly(c,[[-4,-17],[-1,-17],[-3,-1],[-8+s*.3,-1]],shade(o.skirt,-.25))}
 else{line(c,-1.5,-14,-3+s,-2,4.2,shade(o.leg,-.22));line(c,1.5,-14,3-s,-2,4.2,o.leg);line(c,-3+s,-2,-1+s,-1,3.4,'#241a14');line(c,3-s,-2,5.4-s,-1,3.4,'#241a14')}
 torsoArt(c,o,back);if(o.poncho)ponchoArt(c,o);
 if(!o.poncho){const a=mv?-s*.6:0;line(c,4,-25,6+a,-17,3,o.shawl?o.skin:shade(o.coat,.08));oval(c,6.2+a,-16,1.7,1.7,o.skin)}
 if(o.gun){line(c,6,-14,-5,-37,1.8,'#5b3820');line(c,-2.4,-31.5,-6,-39,1.2,'#c6ccd0')}
 if(o.sword)line(c,-4,-14,-10,-3,1.5,'#c6ccd0');
 if(o.bow)bowArt(c,3,-20,0,0);
 if(o.guitar){guitarArt(c,2,-17,-.42);oval(c,3.4,-15.4,1.7,1.7,o.skin);line(c,-4.6,-25,-5.6,-19,3,shade(o.coat,-.12));line(c,-5.6,-19,2.4,-15.6,2.8,shade(o.coat,.08))}
 headArt(c,o,back,mini)}
/** A guitar whose neck points to the right before turning it. */
export function guitarArt(c,x,y,rot){c.save();c.translate(x,y);c.rotate(rot);line(c,4,0,17,0,2.2,'#4a2c18');line(c,16.6,0,20.4,-.2,3.4,'#2e1a0f');oval(c,-5,0,6,5.2,'#8a4f22');oval(c,2,0,4.4,4,'#8a4f22');oval(c,-5,-.4,5,4.3,'#c98a45');oval(c,2,-.4,3.5,3.2,'#c98a45');oval(c,-.6,-.2,1.7,1.7,'#2b1810');line(c,-7.4,-1.8,-7.4,1.8,1.3,'#3b2213');line(c,-7,-.2,17,-.2,.6,'#f3e8cc');c.restore()}
export function bowArt(c,x,y,rot,draw){c.save();c.translate(x,y);c.rotate(rot);c.beginPath();c.arc(-2,0,10,-1,1);c.lineWidth=1.6;c.strokeStyle='#5b3a1e';c.stroke();line(c,3.4,-8.4,3.4-draw,0,.7,'#e8dfc8');line(c,3.4-draw,0,3.4,8.4,.7,'#e8dfc8');c.restore()}
