/** The main canvas and basic drawing helpers. */
import { $ } from '../core/dom';

export type Ctx = CanvasRenderingContext2D;

export const cv: HTMLCanvasElement=$('cv'),cx: Ctx=cv.getContext('2d');
export const mkc=(w: number,h: number)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
export const shade=(h: string,k: number)=>{const n=parseInt(h.slice(1),16),f=(v: number)=>Math.max(0,Math.min(255,k<0?v*(1+k):v+(255-v)*k))|0;return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
export const poly=(c: Ctx,pts: number[][],fill?: string|null,st?: string)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(st){c.strokeStyle=st;c.stroke()}};
export const oval=(c: Ctx,x: number,y: number,a: number,b: number,f: string)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fillStyle=f;c.fill()};
export const line=(c: Ctx,x: number,y: number,a: number,b: number,w: number,s: string)=>{c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=w;c.strokeStyle=s;c.lineCap='round';c.stroke()};
