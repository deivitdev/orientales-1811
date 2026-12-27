/** Isometric projection and depth order. Pure geometry: the simulation never depends on how the view is turned, but the order of the buildings in a mission comes from here. */
import type { Point, Static, StaticKind } from './types';
import { hull } from '../core/math';
import { sim } from './state';

export const TW=32,TH=16;
export const iso=(x: number,y: number,z=0): Point=>[(x-y)*TW,(x+y)*TH-z]; // fixed projection, for drawing sprites
/** How many quarter turns the view is turned. */
export const facing={turn:0};
export const V=(x: number,y: number): Point=>facing.turn===0||!sim.M?[x,y]:facing.turn===1?[y,sim.M.w-x]:facing.turn===2?[sim.M.w-x,sim.M.h-y]:[sim.M.h-y,x];
const unV=(a: number,b: number): Point=>facing.turn===0||!sim.M?[a,b]:facing.turn===1?[sim.M.w-b,a]:facing.turn===2?[sim.M.w-a,sim.M.h-b]:[b,sim.M.h-a];
/** Screen position of a map point; it also takes a spread [x, y] or [x, y, z]. */
interface Project { (x: number,y: number,z?: number): Point; (...v: number[]): Point }
export const P: Project=(x: number,y: number,z=0): Point=>{if(facing.turn){const v=V(x,y);x=v[0];y=v[1]}return[(x-y)*TW,(x+y)*TH-z]};
export const viewW=()=>facing.turn&1?sim.M.h:sim.M.w,viewH=()=>facing.turn&1?sim.M.w:sim.M.h,viewAng=()=>-facing.turn*Math.PI/2;
// where a wall that faces south (+y) or east (+x) on the map points in the current view
export const faceOf=(side: string)=>(side==='S'?['+y','+x','-y','-x']:['+x','-y','-x','+y'])[facing.turn];
export const unP=(sx: number,sy: number)=>unV((sx/TW+sy/TH)/2,(sy/TH-sx/TW)/2);
/** A footprint on the ground, in view coordinates. */
export interface Box { X0: number; Y0: number; X1: number; Y1: number }
export const behind=(a: Box,b: Box)=>(a.X1<=b.X0+.01&&a.Y0<b.Y1)||(a.Y1<=b.Y0+.01&&a.X0<b.X1); // boxes in view coordinates
export const viewBox=(x: number,y: number,r: number): Box=>{const[a,b]=V(x,y);return{X0:a-r,Y0:b-r,X1:a+r,Y1:b+r}};
export function orderStatics(){for(const s of sim.M.st){const a=V(s.x0,s.y0),b=V(s.x1,s.y1);s.X0=Math.min(a[0],b[0]);s.X1=Math.max(a[0],b[0]);s.Y0=Math.min(a[1],b[1]);s.Y1=Math.max(a[1],b[1]);s.al=1;s.op=0;s.holes=null;
  const z=({ranch:(s.hh||0)+16,chapel:104,store:64,tent:54,wall:36} as Partial<Record<StaticKind,number>>)[s.k];s.poly=z?hull(([[s.x0,s.y0],[s.x1,s.y0],[s.x1,s.y1],[s.x0,s.y1]] as Point[]).flatMap(v=>[P(...v),P(...v,z)])):null}
 sim.M.st.sort((a,b)=>a.X0+a.X1+a.Y0+a.Y1-b.X0-b.X1-b.Y0-b.Y1);const out: Static[]=[],seen=new Set<Static>(),vis=(b: Static)=>{if(seen.has(b))return;seen.add(b);for(const a of sim.M.st)if(!seen.has(a)&&Math.abs(a.X0-b.X0)<9&&Math.abs(a.Y0-b.Y0)<9&&behind(a,b))vis(a);out.push(b)};sim.M.st.forEach(vis);sim.M.st=out}
