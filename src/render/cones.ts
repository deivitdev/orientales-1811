/** Vision cones and the reach of each dog's nose. */
import { poly } from './canvas';
import { drawPrints } from './ground';
import { view } from './state';
import { NOSEE } from '../sim/path';
import { P, TH, TW } from '../sim/projection';
import { rule } from '../sim/rules';
import { veiled } from '../sim/smoke';
import { sim } from '../sim/state';
import { FOV, rangeOf } from '../sim/vision';

export function cone(c,f,strong){const R=rangeOf(f),n=22,far=[],near=[];for(let q=0;q<=n;q++){const a=f.ang-FOV+2*FOV*q/n,dx=Math.cos(a),dy=Math.sin(a);let d=.3;while(d<R){if(NOSEE.has(sim.M.at(Math.floor(f.x+dx*d),Math.floor(f.y+dy*d)))||veiled(f.x,f.y,f.x+dx*d,f.y+dy*d))break;d+=.2}d=Math.min(d,R);far.push(P(f.x+dx*d,f.y+dy*d));const e=Math.min(d,R*.5);near.push(P(f.x+dx*e,f.y+dy*e))}
 const col=f.st==='att'?'255,60,40':f.met>.05||f.st==='sus'||f.st==='srch'||f.st==='trk'?'255,150,50':f.ty==='o'?'255,214,90':'150,235,130',o=P(f.x,f.y),k=strong?1.5:1;
 poly(c,[o,...far],`rgba(${col},${.15*k})`);poly(c,[o,...near],`rgba(${col},${.24*k})`);c.lineWidth=1;poly(c,[o,...far],null,`rgba(${col},${.45*k})`)}
// footprints, and the reach of each dog's nose
export function lateGround(c){const on=(x,y)=>Math.abs(x-view.cam.x)<view.vw/2/view.cam.z+80&&Math.abs(y-view.cam.y)<view.vh/2/view.cam.z+80;drawPrints(c,on);if(!view.conesAll)return;for(const d of sim.G.dogs){if(d.st==='eat')continue;const p=P(d.x,d.y),R=rule().smell*1.414;if(!on(...p))continue;c.beginPath();c.ellipse(p[0],p[1],R*TW,R*TH,0,0,7);c.fillStyle=d.met>.05||d.st==='bark'?'rgba(255,130,50,.3)':'rgba(236,190,120,.2)';c.fill();c.setLineDash([4,6]);c.lineWidth=2;c.strokeStyle=d.met>.05||d.st==='bark'?'#ff9a4a':'#f0cf9a';c.stroke();c.setLineDash([])}}
