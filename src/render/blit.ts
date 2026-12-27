/** Ways of drawing a sprite: bent by the wind, with openings, or lying flat as a shadow. */
import { mkc } from './canvas';
import { RS } from './sprites';

// draw a sprite sheared by the wind; py is the local height that stays fixed
export function putSkew(c,s,x,y,k,py=0){c.save();c.transform(1,0,-k,1,x+k*py,y);c.drawImage(s.c,-s.ax,-s.ay,s.w,s.h);c.restore()}
// draw a house with soft round openings, so that the rest of it stays solid
const cutC=mkc(1,1),cutX=cutC.getContext('2d');
export function putCut(c,sp,p,s){if(cutC.width<sp.c.width||cutC.height<sp.c.height){cutC.width=Math.max(cutC.width,sp.c.width);cutC.height=Math.max(cutC.height,sp.c.height)}const w=sp.c.width,h=sp.c.height;cutX.globalCompositeOperation='source-over';cutX.clearRect(0,0,w,h);cutX.drawImage(sp.c,0,0);cutX.globalCompositeOperation='destination-out';
 for(const[x,y,R]of s.holes){const a=(x-p[0]+sp.ax)*RS,b=(y-p[1]+sp.ay)*RS,q=R*RS*(.55+.45*s.op),g=cutX.createRadialGradient(a,b,0,a,b,q);g.addColorStop(0,`rgba(0,0,0,${.86*s.op})`);g.addColorStop(.62,`rgba(0,0,0,${.8*s.op})`);g.addColorStop(1,'rgba(0,0,0,0)');cutX.fillStyle=g;cutX.fillRect(a-q,b-q,q*2,q*2)}
 c.drawImage(cutC,0,0,w,h,p[0]-sp.ax,p[1]-sp.ay,sp.w,sp.h)}
// lay an upright sprite flat on the ground along the light direction d (offset per pixel of height)
export function castSprite(c,sp,x,y,d){c.save();c.transform(1,0,-d[0],-d[1],x,y);c.drawImage(sp.c,-sp.ax,-sp.ay,sp.w,sp.h);c.restore()}
