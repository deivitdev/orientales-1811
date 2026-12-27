/** Heroes and carts as they appear on the map. */
import { PI } from '../core/math';
import { SIDES } from '../data/sides';
import { AN } from './anim';
import { figure } from './figures';
import { cartDraw } from './props';
import { man } from './rig';
import { view } from './state';
import { tileOf } from '../sim/path';
import { P, behind, viewBox } from '../sim/projection';
import { foeById } from '../sim/rules';
import { sim } from '../sim/state';

export const TALL=new Set(['tall']),covered=u=>{const b=viewBox(u.x,u.y,.2);return sim.M.st.some(s=>TALL.has(s.k)&&s.x0-u.x<5&&s.y0-u.y<5&&s.x1>u.x-3&&s.y1>u.y-3&&behind(b,s))};
export const lookOf=f=>f.named?'h_'+f.named:SIDES[sim.L.side].look+f.ty;
export function drawUnit(c,u){const p=P(u.x,u.y);if(u.k==='scout'){man(c,u,'scout',p);return}if(u.npc){const dx=u.path.length?P(u.path[0][0],u.path[0][1])[0]-p[0]:-1;cartDraw(c,p[0],p[1],1,u.go?u.ph*.5:0,dx<0);return}const wet=tileOf(u)==='~';if(wet){c.beginPath();c.ellipse(p[0],p[1],14+Math.sin(view.clock*4)*2,6,0,0,7);c.lineWidth=1.4;c.strokeStyle='#dcece6';c.stroke()}const q=man(c,u,u.disg>0?SIDES[sim.L.side].look+'s':u.k,p);if(u.carry&&q){const f=foeById(u.carry),a=AN.get(u.id),b=Math.sin(a.ph*4*PI)*a.mv;c.save();c.translate(q.sh[0],q.sh[1]-3-b*.5);c.scale(q.f,1);c.rotate(1.62+b*.03);c.scale(.82,.82);c.translate(2,19);figure(c,lookOf(f),true,0,0);c.restore()}}
