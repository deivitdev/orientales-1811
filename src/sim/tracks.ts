/** Footprints: left on dirt, or anywhere with wet feet. Boots of the garrison raise no questions. */
import type { Foe } from './types';
import { adiff, hyp } from '../core/math';
import { comb } from './alert';
import { say } from './host';
import { findPath, tileOf, walk } from './path';
import { isBoss, known, rule } from './rules';
import { sim } from './state';
import { FOV } from './vision';

export function tracks(dt: number){if(!sim.L.dogs)return;for(const u of sim.G.units){if(u.npc||u.gone||u.hp<=0)continue;const t=tileOf(u),water=t==='~'||t==='=';u.wet=water?5:Math.max(0,(u.wet||0)-dt);
  if(!u.lp){u.lp=[u.x,u.y];continue}if(hyp(u.x-u.lp[0],u.y-u.lp[1])<.6)continue;const ang=Math.atan2(u.y-u.lp[1],u.x-u.lp[0]);u.lp=[u.x,u.y];
  if(!water&&t!=='t'&&(t===','||u.wet>0)&&!known(u)&&!(u.disg>0&&u.blown<=0)){sim.G.prints.push({n:++sim.G.pn,u:u.id,x:u.x,y:u.y,ang,t:0,wet:t===','?0:1});if(sim.G.prints.length>240)sim.G.prints.shift()}}
 for(const p of sim.G.prints)p.t+=dt;sim.G.prints=sim.G.prints.filter(p=>p.t<rule().print)}
// a patrolling guard who comes across a track follows it to its end and combs the area
export function findTrack(f: Foe){if(f.st!=='patrol'||f.esc||isBoss(f)||sim.G.t<(f.tcd||0))return false;
 const p=sim.G.prints.filter(p=>p.t>2.5&&hyp(p.x-f.x,p.y-f.y)<2.3&&Math.abs(adiff(Math.atan2(p.y-f.y,p.x-f.x),f.ang))<FOV&&!sim.G.foes.some(o=>o.st==='trk'&&o.tu===p.u)).sort((a,b)=>b.n-a.n)[0];if(!p)return false;
 f.st='trk';f.tu=p.u;f.tn=p.n-1;f.tcd=sim.G.t+45;f.path=[];f.mark=1.2;f.wary=40;f.tx=p.x;f.ty2=p.y;say(['A guard found footprints and is following them','Un guardia encontró huellas y las está siguiendo']);return true}
export function followTrack(f: Foe,dt: number){const p=sim.G.prints.filter(p=>p.u===f.tu&&p.n>f.tn!).sort((a,b)=>a.n-b.n)[0];
 if(!p||hyp(p.x-f.x,p.y-f.y)>7){f.tcd=sim.G.t+45;comb(f,3);return}
 if(!f.path.length){f.path=findPath(f.x,f.y,p.x,p.y);if(!f.path.length)f.tn=p.n}walk(f,1.8,dt);if(hyp(p.x-f.x,p.y-f.y)<.55){f.tn=p.n;f.tx=p.x;f.ty2=p.y;f.path=[];sim.G.prints=sim.G.prints.filter(q=>q!==p)}}
