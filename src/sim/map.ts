/** The tile map and how it is built from a level.
 * Terrain: . grass  , dirt  ~ deep water  = ford  t tall grass  T tree  # wall  f fence  B building  o low prop
 *          z ditch  b boards of a bridge  G closed gate */
import type { Point, Static, StaticKind, Waypoint } from './types';
import { hyp, rng } from '../core/math';
import { LV } from '../data/levels';
import { host } from './host';
import { orderStatics } from './projection';
import { sim } from './state';

export class Map2{
 /** Terrain by row, static things, campfires, and points that random trees leave free. */
 w: number;h: number;t: string[];st: Static[];fires: Point[];keep: (Point|Waypoint)[];r: ()=>number;palm: boolean;
 constructor(w: number,h: number,seed: number){this.w=w;this.h=h;this.t=Array(w*h).fill('.');this.st=[];this.fires=[];this.keep=[];this.r=rng(seed);this.palm=false}
 at(i: number,j: number){return i<0||j<0||i>=this.w||j>=this.h?'X':this.t[j*this.w+i]}
 set(i: number,j: number,c: string){i|=0;j|=0;if(i>=0&&j>=0&&i<this.w&&j<this.h)this.t[j*this.w+i]=c}
 rect(x: number,y: number,w: number,h: number,c: string){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)this.set(i,j,c)}
 road(pts: Point[],r=.9){for(let k=1;k<pts.length;k++){const[a,b]=pts[k-1],[c,d]=pts[k],n=Math.ceil(hyp(c-a,d-b)*3);for(let q=0;q<=n;q++){const x=a+(c-a)*q/n,y=b+(d-b)*q/n;for(let j=Math.floor(y-r);j<=y+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++)if(hyp(i+.5-x,j+.5-y)<=r&&'.t'.includes(this.at(i,j)))this.set(i,j,',')}}}
 grass(...cs: [number,number,number][]){for(const[x,y,r]of cs)for(let j=0;j<this.h;j++)for(let i=0;i<this.w;i++)if(hyp(i+.5-x,j+.5-y)<r&&this.at(i,j)==='.')this.set(i,j,'t')}
 add(k: StaticKind,x: number,y: number,w=1,h=1,c='B',o: { v?: number; hh?: number }={}){this.rect(x,y,w,h,c);this.st.push({k,x0:x,y0:y,x1:x+w,y1:y+h,...o} as Static)}
 wall(x: number,y: number,w: number,h: number,gaps: Point[]=[]){this.ring(x,y,w,h,gaps,'wall','#')}
 fence(x: number,y: number,w: number,h: number,gaps: Point[]=[]){this.ring(x,y,w,h,gaps,'fence','f')}
 ring(x: number,y: number,w: number,h: number,gaps: Point[],k: StaticKind,c: string){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if((i===x||j===y||i===x+w-1||j===y+h-1)&&!gaps.some(g=>g[0]===i&&g[1]===j)&&'.,t'.includes(this.at(i,j)))this.add(k,i,j,1,1,c)}
 fire(x: number,y: number){this.add('fire',x,y,1,1,'o');this.fires.push([x+.5,y+.5])}
 scatter(n: number,x: number,y: number,w: number,h: number){for(let q=0;q<n;q++){const i=x+this.r()*w|0,j=y+this.r()*h|0;if(!'.t'.includes(this.at(i,j))||this.keep.some(k=>hyp(k[0]-i-.5,k[1]-j-.5)<1.6))continue;this.add('tree',i,j,1,1,'T',{v:this.r()*4|0})}}
 /** Solid walls along a closed line of points. */
 rampart(pts: Point[],gaps: Point[]=[]){pts.forEach(([a,b],k)=>{const[c,d]=pts[(k+1)%pts.length]!,n=Math.ceil(hyp(c-a,d-b)*6);for(let q=0;q<=n;q++){const i=Math.floor(a+(c-a)*q/n),j=Math.floor(b+(d-b)*q/n);if(!'#B'.includes(this.at(i,j))&&!gaps.some(g=>g[0]===i&&g[1]===j))this.add('wall',i,j,1,1,'#')}})}
 /** A solid round corner of a fort. */
 bastion(x: number,y: number,r: number){for(let j=Math.floor(y-r);j<=y+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++)if(hyp(i+.5-x,j+.5-y)<=r&&!'#B'.includes(this.at(i,j)))this.add('wall',i,j,1,1,'#')}
 done(){for(let j=0;j<this.h;j++)for(let i=0;i<this.w;i++)if(this.at(i,j)==='t')this.st.push({k:'tall',x0:i,y0:j,x1:i+1,y1:j+1,v:(i*7+j*13)%4} as Static);
 }
}
export function setMap(i: number){sim.M=buildMap(i);orderStatics();host.mapChanged()}
function buildMap(i: number){const l=LV[i],m=new Map2(...l.size);m.keep=[...l.foes.flatMap(f=>f[1]),...l.objs.filter(o=>o.x).map((o): Point=>[o.x!,o.y!]),...(l.scout?[l.scout]:[]),...Object.values(l.team),...(l.carts||[]),[l.exit[0]+l.exit[2]/2,l.exit[1]+l.exit[3]/2]];l.build(m);for(const p of l.passages||[]){const[x,y,w,h]=p.at;if(p.k==='gate')m.add('gate',x,y,w,h,'G',{v:0});else m.rect(x,y,w,h,'b')}for(const[x,y]of l.flags)m.st.push({k:'flag',x0:x-.05,y0:y-.05,x1:x+.05,y1:y+.05} as Static);m.done();return m}
/** Opens or destroys what the objectives already done have opened or destroyed. Needed after the map is rebuilt for a save. */
export function passages(){for(const p of sim.L.passages||[])if(sim.G.objs[p.obj]!.done){const[x,y,w,h]=p.at;sim.M.rect(x,y,w,h,p.then);for(const s of sim.M.st)if(s.k==='gate'&&s.x0===x&&s.y0===y)s.v=1}}
