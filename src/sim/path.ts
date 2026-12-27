/** Walkable terrain, lines of sight and pathfinding. */
import type { Mover, Point } from './types';
import { adiff, hyp } from '../core/math';
import { sim } from './state';

/* Terrain: . grass  , dirt  ~ deep water  = ford  t tall grass  T tree  # wall  f fence  B building  o low prop  z ditch  b bridge  G gate */
export const NOWALK=new Set(['T','#','f','B','o','z','G']),NOSEE=new Set(['T','#','B','G']);
export const can=(i: number,j: number,sw?: boolean|number)=>{const c=sim.M.at(i,j);return c!=='X'&&!NOWALK.has(c)&&(sw||c!=='~')};
export function los(ax: number,ay: number,bx: number,by: number){const d=hyp(bx-ax,by-ay),n=Math.ceil(d*5);for(let k=1;k<n;k++){const i=Math.floor(ax+(bx-ax)*k/n),j=Math.floor(ay+(by-ay)*k/n);if(NOSEE.has(sim.M.at(i,j)))return false}return true}
export function clear(ax: number,ay: number,bx: number,by: number,sw?: boolean|number){const d=hyp(bx-ax,by-ay)||1,n=Math.ceil(d*5),nx=-(by-ay)/d*.26,ny=(bx-ax)/d*.26;for(let k=0;k<=n;k++){const x=ax+(bx-ax)*k/n,y=ay+(by-ay)*k/n;if(!can(Math.floor(x+nx),Math.floor(y+ny),sw)||!can(Math.floor(x-nx),Math.floor(y-ny),sw))return false}return true}
export function findPath(ax: number,ay: number,bx: number,by: number,sw?: boolean|number): Point[]{
 const w=sim.M.w,h=sim.M.h,s=Math.floor(ay)*w+Math.floor(ax);let gi=Math.max(0,Math.min(w-1,Math.floor(bx))),gj=Math.max(0,Math.min(h-1,Math.floor(by)));
 const g=new Float32Array(w*h).fill(1e9),from=new Int32Array(w*h).fill(-1),cl=new Uint8Array(w*h),heap: Point[]=[];
 const H=(i: number,j: number)=>hyp(i-gi,j-gj),push=(n: number,f: number)=>{let k=heap.length;heap.push([f,n]);while(k){const p=k-1>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p}},
 pop=()=>{const r=heap[0],e=heap.pop()!;if(heap.length){heap[0]=e;let k=0;for(;;){let c=2*k+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[k][0]<=heap[c][0])break;[heap[c],heap[k]]=[heap[k],heap[c]];k=c}}return r[1]};
 g[s]=0;push(s,0);let best=s,bh=H(s%w,s/w|0);const goal=gj*w+gi;
 while(heap.length){const n=pop();if(cl[n])continue;cl[n]=1;const i=n%w,j=n/w|0,hh=H(i,j);if(hh<bh){bh=hh;best=n}if(n===goal)break;
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=i+di,b=j+dj;if(!can(a,b,sw))continue;if(di&&dj&&(!can(a,j,sw)||!can(i,b,sw)))continue;const q=b*w+a,c=g[n]+(di&&dj?1.414:1)*(sim.M.at(a,b)==='~'?1.6:1);if(c<g[q]){g[q]=c;from[q]=n;push(q,c+H(a,b))}}}
 const pts: Point[]=[];for(let n=best;n!==s&&n>=0;n=from[n])pts.push([n%w+.5,(n/w|0)+.5]);pts.reverse();
 if(best===goal){const f: Point=[Math.min(gi+.75,Math.max(gi+.25,bx)),Math.min(gj+.75,Math.max(gj+.25,by))];if(pts.length)pts[pts.length-1]=f;else pts.push(f)}
 const out: Point[]=[];let cx=ax,cy=ay,k=0;while(k<pts.length){let q=k;while(q+1<pts.length&&clear(cx,cy,pts[q+1][0],pts[q+1][1],sw))q++;out.push(pts[q]);[cx,cy]=pts[q];k=q+1}
 return out}
export function walk(e: Mover,v: number,dt: number){if(!e.path.length)return true;let left=v*dt;while(left>0&&e.path.length){const[x,y]=e.path[0],d=hyp(x-e.x,y-e.y);if(d>.001){const a=Math.atan2(y-e.y,x-e.x);e.ang+=adiff(a,e.ang)*Math.min(1,dt*12)}if(d<=left){e.x=x;e.y=y;e.path.shift();left-=d}else{e.x+=(x-e.x)/d*left;e.y+=(y-e.y)/d*left;left=0}}e.ph+=v*dt*4;return!e.path.length}
export const tileOf=(e: { x: number; y: number })=>sim.M.at(Math.floor(e.x),Math.floor(e.y));
