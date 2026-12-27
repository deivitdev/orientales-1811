/** Pure numeric helpers shared by the simulation and the renderer. */
type Pt = [number, number];

export const hyp=Math.hypot,PI=Math.PI;
export const adiff=(a: number,b: number)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
export const rng=(s: number)=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const lerp=(a: number,b: number,t: number)=>a+(b-a)*t,ease=(t: number)=>t*t*(3-2*t),mix3=(a: number[],b: number[],t: number): number[]=>t<=0?a:[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
export const hash=(n: number)=>{const v=Math.sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v)};
export function hull(p: Pt[]): Pt[]{p=[...p].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o: Pt,a: Pt,b: Pt)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=(q: Pt[])=>{const h: Pt[]=[];for(const v of q){while(h.length>1&&cr(h[h.length-2],h[h.length-1],v)<=0)h.pop();h.push(v)}h.pop();return h};return[...half(p),...half(p.reverse())]}
export const inside=(q: number[][],x: number,y: number)=>{let k=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i][1]>y)!==(q[j][1]>y)&&x<(q[j][0]-q[i][0])*(y-q[i][1])/(q[j][1]-q[i][1])+q[i][0])k=!k;return k};
