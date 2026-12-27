/** Outlines, labels and icons over the map. */
import { locale, tr } from '../core/i18n';
import { PI, hull, hyp } from '../core/math';
import { short } from '../data/history';
import { ROLES } from '../data/roles';
import { BOX, HAZ, PROP } from '../data/texts';
import { AN } from './anim';
import { line, mkc, oval, poly } from './canvas';
import { dogArt, hazArt, lootArt } from './props';
import { rig } from './rig';
import { view } from './state';
import { drawUnit, lookOf } from './units';
import { label, spot } from '../sim/goals';
import { count } from '../sim/inventory';
import { P } from '../sim/projection';
import { unit } from '../sim/rules';
import { isRuined, works } from '../sim/sabotage';
import { session, sim } from '../sim/state';
import { ui } from '../ui/state';

// coloured outline around anything drawn at world position (x,y); shown on top of roofs and trees
const oc=mkc(280,280),ox2=oc.getContext('2d');
function outline(c,x,y,col,draw,w=1.7){const p=P(x,y);ox2.setTransform(1,0,0,1,0,0);ox2.globalCompositeOperation='source-over';ox2.clearRect(0,0,280,280);ox2.setTransform(2,0,0,2,140-p[0]*2,200-p[1]*2);draw(ox2);ox2.setTransform(1,0,0,1,0,0);ox2.globalCompositeOperation='source-in';ox2.fillStyle=col;ox2.fillRect(0,0,280,280);for(let q=0;q<8;q+=w<1.5?2:1)c.drawImage(oc,p[0]-70+Math.cos(q*PI/4)*w,p[1]-100+Math.sin(q*PI/4)*w,140,140);draw(c)}
let tags=[];
export function tag(c,x,y,t,col){const k=Math.min(1.15,1/view.cam.z),h=18*k,L0=view.cam.x-view.vw/2/view.cam.z,R0=view.cam.x+view.vw/2/view.cam.z;c.font='700 '+13*k+'px "Alegreya Sans",sans-serif';c.textAlign='center';const w=c.measureText(t).width+12*k;if(x>L0&&x<R0)x=Math.max(L0+w/2+3*k,Math.min(R0-w/2-3*k,x)); // same size on screen at any zoom, never cut by the edge
 for(let q=0;q<6&&tags.some(e=>Math.abs(e[0]-x)<(e[2]+w)/2+2&&Math.abs(e[1]-y)<h);q++)y-=h;tags.push([x,y,w]);c.fillStyle='#16211ce8';c.fillRect(x-w/2,y-12*k,w,17*k);c.fillStyle=col;c.fillText(t,x,y+k)}
function bagIcon(c,x,y){oval(c,x,y,8.5,8.5,'#16211cd8');c.beginPath();c.arc(x,y,8.5,0,7);c.lineWidth=1.4;c.strokeStyle='#e9c04b';c.stroke();poly(c,[[x-4,y+4],[x-4.6,y-.4],[x-1.6,y-2.6],[x+1.6,y-2.6],[x+4.6,y-.4],[x+4,y+4]],'#e9c04b');line(c,x-2.2,y-4.6,x+2.2,y-4.6,2,'#e9c04b')}
export function drawMarks(c,on){tags=[];for(const f of sim.G.foes)if((f.named||f.role)&&!f.carried){const p=P(f.x,f.y,f.down?24:66);if(on(p[0],p[1]))tag(c,p[0],p[1],f.named?short(f.named,locale.lang==='es'?1:0):tr(ROLES[f.role].n),'#ffc9a0')}
 const GOLD='#ffd24a',seen=(e)=>{const p=P(e.x,e.y);return on(p[0],p[1])},foe=(q,f)=>{const a=AN.get(f.id),p=P(f.x,f.y);if(a)rig(q,lookOf(f),p[0],p[1],f.ang,a)};
 const boxes=sim.G.loot.filter(b=>b.items.length&&seen(b)),fallen=sim.G.foes.filter(f=>f.down&&!f.carried&&f.loot.length&&seen(f)),leads=session.sel.map(unit).filter(Boolean);
 if(view.highlight){for(const d of sim.G.dogs)if(seen(d)){outline(c,d.x,d.y,'#ff9a4a',q=>dogArt(q,d,P(d.x,d.y)),1.6);const p=P(d.x,d.y,34);tag(c,p[0],p[1],tr(['Dog','Perro']),'#ffb98a')}for(const f of sim.G.foes)if(!f.down&&seen(f))outline(c,f.x,f.y,f.ty==='o'?'#ffb52e':'#ff5a46',q=>foe(q,f),1.2);for(const u of sim.G.units)if(!u.npc&&!u.gone&&u.hp>0&&seen(u))outline(c,u.x,u.y,'#ffffff',q=>drawUnit(q,u),1.2);
  for(const b of boxes){outline(c,b.x,b.y,GOLD,q=>lootArt(q,b));const p=P(b.x,b.y,30);tag(c,p[0],p[1],tr(BOX[b.ty])+': '+count(b.items),GOLD)}for(const f of fallen){outline(c,f.x,f.y,GOLD,q=>foe(q,f));const p=P(f.x,f.y,28);tag(c,p[0],p[1],count(f.loot),GOLD)}
  for(const h of sim.G.haz)if(!h.done&&!h.roll&&seen(h)){outline(c,h.x,h.y,'#6fe0b0',q=>hazArt(q,h));const p=P(h.x,h.y,h.ty==='wasps'?58:h.ty==='cart'?56:30);tag(c,p[0],p[1],tr(HAZ[h.ty][0]),'#6fe0b0')}for(const b of sim.G.bld)if(seen(b)){const p=P(b.x,b.y,24);tag(c,p[0],p[1],tr(b.known?(b.guard?['Soldier inside','Soldado adentro']:['Empty house','Sin enemigos']):['Door','Puerta']),b.known&&b.guard?'#ff8d78':'#e8e0cc')}
  works().forEach((w,n)=>{if(isRuined(n)||!seen(w))return;const p=P(w.x,w.y,58);tag(c,p[0],p[1],tr(PROP[w.k==='alarm'?'tar':'arms'][0]),'#6fe0b0')});
  for(const o of sim.L.objs){const s=sim.G.objs[o.id].done?null:spot(o);if(s&&seen(s)){const p=P(s.x,s.y,72);tag(c,p[0],p[1],tr(label(o)),'#8fc1dc')}}return}
 // what Joaquín could ruin, while he is the one chosen
 if(leads.length===1&&leads[0].k==='j')works().forEach((w,n)=>{if(isRuined(n)||!seen(w))return;const p=P(w.x,w.y,52),b=Math.sin(view.clock*3)*2;poly(c,[[p[0],p[1]+b+7],[p[0]-6,p[1]+b],[p[0],p[1]+b-7],[p[0]+6,p[1]+b]],'#6fe0b0','#16211c')});
 // without the highlight: a small bag over loot that is close to the chosen hero
 for(const e of[...boxes,...fallen])if(leads.some(u=>hyp(u.x-e.x,u.y-e.y)<6)){const p=P(e.x,e.y,('down' in e&&e.down?26:32)+Math.sin(view.clock*2.4+e.x)*1.6);bagIcon(c,p[0],p[1])}
 if(ui.hover?.type==='haz')outline(c,ui.hover.e.x,ui.hover.e.y,'#6fe0b0',q=>hazArt(q,ui.hover.e));if(ui.hover?.type==='bld'){const b=ui.hover.e,z=PROP[b.k][2],q=[[b.x0,b.y0],[b.x1,b.y0],[b.x1,b.y1],[b.x0,b.y1]],d=P(b.x,b.y);c.lineWidth=2;poly(c,hull([...q.map(v=>P(...v)),...q.map(v=>P(...v,z-12))]),null,'#ffffffb0');c.beginPath();c.ellipse(d[0],d[1],13,6.5,0,0,7);c.stroke()}
 if(ui.hover?.type==='foe'&&ui.hover.e.hp===undefined)outline(c,ui.hover.e.x,ui.hover.e.y,ui.hover.e.down?(ui.hover.e.loot.length?GOLD:'#d8d2c2'):'#ff5a46',q=>foe(q,ui.hover.e),1.3);else if(ui.hover?.type==='hero'&&ui.hover.e.hp>0)outline(c,ui.hover.e.x,ui.hover.e.y,'#ffffff',q=>drawUnit(q,ui.hover.e),1.3);else if(ui.hover?.type==='box'&&ui.hover.e.items.length)outline(c,ui.hover.e.x,ui.hover.e.y,GOLD,q=>lootArt(q,ui.hover.e))}
