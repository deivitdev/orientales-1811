/** Guard dogs: they follow their handler, smell through grass and disguises, bark and never bite. */
import type { Dog, Unit } from './types';
import { adiff, hyp } from '../core/math';
import { noise, suspect } from './alert';
import { say } from './host';
import { findPath, walk } from './path';
import { foeById, fx, known, rule, unit } from './rules';
import { sim } from './state';

const smells=(d: Dog,u: Unit)=>!u.npc&&!u.gone&&u.hp>0&&!known(u)&&!(u.wet!>0)&&hyp(u.x-d.x,u.y-d.y)<rule().smell*(d.st==='bark'?1.7:1);
export function updDog(d: Dog,dt: number){const h=foeById(d.h);d.cd=Math.max(0,d.cd-dt);if(h&&!h.down){d.hx=h.x;d.hy=h.y}
 if(d.st==='eat'){if(d.fx!=null&&hyp(d.fx-d.x,d.fy!-d.y)>.5&&d.t>0){d.rp-=dt;if(d.rp<=0){d.rp=.5;d.path=findPath(d.x,d.y,d.fx,d.fy!);if(!d.path.length)d.fx=null}walk(d,3,dt);return}d.path=[];d.t-=dt;if(d.t<=0){d.st='heel';d.cd=4;d.fx=null}return}
 const near=sim.G.units.filter(u=>smells(d,u)).sort((a,b)=>hyp(a.x-d.x,a.y-d.y)-hyp(b.x-d.x,b.y-d.y))[0];
 if(d.st==='bark'){d.t-=dt;d.yap=(d.yap||0)-dt;if(near){d.tgt=near.id;d.lost=0}else d.lost=(d.lost||0)+dt;const u=unit(d.tgt);
  if(d.lost>2||d.t<=0||!u){d.st='heel';d.met=0;d.cd=7;d.path=[];return}
  if(d.yap<=0){d.yap=.85;fx('bark',{x:d.x,y:d.y});d.calls=(d.calls||0)+1;if(d.calls%4===1){noise(d.x,d.y,6,3);if(h&&!h.down&&h.st!=='att')suspect(h,u.x,u.y,0,3)}}
  if(near&&hyp(u.x-d.x,u.y-d.y)>1.5){d.rp-=dt;if(d.rp<=0){d.rp=.4;d.path=findPath(d.x,d.y,u.x,u.y)}walk(d,2.9,dt)}else{d.path=[];d.ang+=adiff(Math.atan2(u.y-d.y,u.x-d.x),d.ang)*Math.min(1,dt*8)}return}
 if(near&&d.cd<=0){d.met=Math.min(1,d.met+dt*.6*rule().met*(hyp(near.x-d.x,near.y-d.y)<1.6?1.6:1));d.ang+=adiff(Math.atan2(near.y-d.y,near.x-d.x),d.ang)*Math.min(1,dt*5);
  if(d.met>=1){d.st='bark';d.t=10;d.tgt=near.id;d.yap=0;d.calls=0;d.lost=0;say(['The dog has smelled you! Get away, or throw it charque','¡El perro te olió! Alejate, o tirale charque'],1);return}if(d.met>.3){d.path=[];return}}
 else d.met=Math.max(0,d.met-dt*.4);
 const a=h&&!h.down?h.ang+2.5:0,gx=d.hx+Math.cos(a),gy=d.hy+Math.sin(a),far=hyp(gx-d.x,gy-d.y);d.rp-=dt;if(far>.9&&d.rp<=0){d.rp=.6;d.path=findPath(d.x,d.y,gx,gy)}if(d.path.length)walk(d,far>3?2.6:1.5,dt)}
