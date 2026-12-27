/** The minimap. */
import { $ } from '../core/dom';
import { mkc, oval, poly } from './canvas';
import { GS } from './ground';
import { view } from './state';
import { spot } from '../sim/goals';
import { P } from '../sim/projection';
import { sim } from '../sim/state';

export const mc=$('mini'),mx=mc.getContext('2d');
export function drawMini(){if(!mc.offsetWidth)return;const W=336,H=176,k=Math.min(W/view.ground.width,H/view.ground.height)*GS,ox=W/2-(-view.GX-40+view.ground.width/GS/2)*k,oy=6;if(!view.mini0){view.mini0=mkc(W,H);const q=view.mini0.getContext('2d');q.drawImage(view.ground,(W-view.ground.width/GS*k)/2,oy-40*k,view.ground.width/GS*k,view.ground.height/GS*k);q.setTransform(k,0,0,k,ox,oy);for(const s of sim.M.st)if('BT#'.includes(sim.M.at(s.x0,s.y0)))poly(q,[P(s.x0,s.y0),P(s.x1,s.y0),P(s.x1,s.y1),P(s.x0,s.y1)],s.k==='tree'||s.k==='ombu'?'#37532c':'#e8dcc4')}
 mx.setTransform(1,0,0,1,0,0);mx.clearRect(0,0,W,H);mx.drawImage(view.mini0,0,0);const d=(x,y,r,col)=>{const p=P(x,y);oval(mx,p[0]*k+ox,p[1]*k+oy,r,r,col)};
 for(const f of sim.G.foes)if(!f.down)d(f.x,f.y,f.named?5:3.5,f.ty==='o'?'#ffd75e':'#ff6a50');for(const o of sim.L.objs){const s=sim.G.objs[o.id].done?null:spot(o);if(s)d(s.x,s.y,5,'#8fc1dc')};for(const b of sim.G.loot)if(b.items.length)d(b.x,b.y,2.6,'#e9c04b');for(const u of sim.G.units)if(!u.gone)d(u.x,u.y,4.5,'#fff');
 mx.lineWidth=2;mx.strokeStyle='#fffc';{const a=P(0,0),b=P(1,1),q=[Math.sign(Math.round(a[0]-b[0])),Math.sign(Math.round(a[1]-b[1]))],nx=W/2+q[0]*W*.46,ny=H/2+q[1]*H*.41;oval(mx,nx,ny,12,12,'#16211cd8');mx.font='700 19px "Alegreya Sans",sans-serif';mx.textAlign='center';mx.fillStyle='#fff';mx.fillText('N',nx,ny+7)}mx.strokeRect((view.cam.x-view.vw/2/view.cam.z)*k+ox,(view.cam.y-view.vh/2/view.cam.z)*k+oy,view.vw/view.cam.z*k,view.vh/view.cam.z*k);view.mini={k,ox,oy}}
