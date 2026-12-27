/** Written orders: a numbered trail for each hero. */
import { tr } from '../core/i18n';
import { HERO } from '../data/skills';
import { line } from './canvas';
import { tag } from './marks';
import { planText } from '../sim/orders';
import { P } from '../sim/projection';
import { heroesIn, tgtOf } from '../sim/rules';
import { sim } from '../sim/state';

const PLANC={g:'#ff8d78',n:'#ffd27a',s:'#8fc8f0',j:'#a8e08a',m:'#d9c8ff',z:'#ffb7d0'};
export function drawPlans(c){for(const u of sim.G.units){const steps=u.plan?.length?u.plan:[...(u.ord?.sync?[u.ord]:[]),...(u.queue||[])];if(!steps.length)continue;let a=P(u.x,u.y);const col=PLANC[u.k]||'#fff';steps.forEach((o,q)=>{const T=tgtOf(o);if(!T||T.x==null)return;const b=P(T.x,T.y);c.setLineDash([7,5]);line(c,a[0],a[1],b[0],b[1],2.4,col);c.setLineDash([]);c.beginPath();c.ellipse(b[0],b[1],13,6.5,0,0,7);c.lineWidth=2.4;c.strokeStyle=col;c.stroke();a=b})}}
export function planMarks(c){for(const u of sim.G.units){(u.plan||[]).forEach((o,q)=>{const T=tgtOf(o);if(!T||T.x==null)return;const p=P(T.x,T.y,o.k==='move'?12:58+q*2);tag(c,p[0],p[1],(q+1)+'. '+HERO[u.k].n+': '+planText(o),PLANC[u.k]||'#fff')});if(u.ord?.sync&&u.rdy){const p=P(u.x,u.y,60);tag(c,p[0],p[1],tr(['Ready','Listo']),PLANC[u.k])}}
 for(const b of sim.G.bld){const H=heroesIn(b);if(H.length){const p=P((b.x0+b.x1)/2,(b.y0+b.y1)/2,b.hh+34);tag(c,p[0],p[1],tr(['Inside: ','Adentro: '])+H.map(h=>HERO[h.k].n).join(', '),'#fff')}}}
