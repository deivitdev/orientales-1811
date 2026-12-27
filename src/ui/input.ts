/** Pointer, touch, keyboard and wheel. */
import { toggleMusic } from '../audio/audio';
import { $, still } from '../core/dom';
import { locale } from '../core/i18n';
import { hyp } from '../core/math';
import { store } from '../core/store';
import { AB } from '../data/skills';
import { clampCam, size, turnView } from '../render/camera';
import { cv } from '../render/canvas';
import { mc } from '../render/minimap';
import { view } from '../render/state';
import { say } from '../sim/host';
import { dropItem, give, useItem } from '../sim/inventory';
import { order, runPlan } from '../sim/orders';
import { unit } from '../sim/rules';
import { session, sim } from '../sim/state';
import { SYS, click, pick, setFuse, skill } from './commands';
import { brief, carryOn, menu } from './dialogs';
import { near } from './picking';
import { keptGame, load, save } from './session';
import { ui } from './state';
import { drawTitle } from './title';
import { keyOf, TU, tutMark, tutOff } from './tutorial';

const span=()=>{const[a,b]=[...ptr.values()];return[hyp(a[0]-b[0],a[1]-b[1]),(a[0]+b[0])/2,(a[1]+b[1])/2]};
const ptr=new Map();
let lastT=0,lastP=[0,0],pinch=null;
const up=e=>{if(!ptr.delete(e.pointerId)||!ui.drag)return;if(ptr.size){const[a]=[...ptr.values()];ui.drag={x:a[0],y:a[1],cx:view.cam.x,cy:view.cam.y,moved:true,b:0};pinch=null;return}const d=ui.drag;ui.drag=null;
 if(d.moved&&e.pointerType==='touch'&&d.t&&performance.now()-d.t<60&&hyp(d.vx,d.vy)>120&&!still.matches)ui.camV=[Math.max(-1800,Math.min(1800,d.vx))/view.cam.z,Math.max(-1800,Math.min(1800,d.vy))/view.cam.z];if(d.moved||d.held||e.type==='pointercancel')return;if(d.b===2){if(session.mode)session.mode=null;else{const f=near(sim.G.foes,e.clientX,e.clientY,20,36);view.watch=f?f.id:null}return}const now=performance.now(),dbl=now-lastT<320&&hyp(e.clientX-lastP[0],e.clientY-lastP[1])<24;lastT=now;lastP=[e.clientX,e.clientY];click(e.clientX,e.clientY,{run:dbl,add:e.shiftKey,touch:e.pointerType==='touch'});if(ui.moreOpen)ui.moreOpen=false};
// pointer tracking for hover info; touch uses a long press instead
let press: any=0;

export function initInput(){
ui.fuse=!!store.get('fuse',0);
cv.addEventListener('pointerdown',e=>{if(ui.screen!=='game')return;cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1)ui.drag={x:e.clientX,y:e.clientY,cx:view.cam.x,cy:view.cam.y,moved:false,b:e.button};else if(ptr.size===2){if(ui.drag)ui.drag.moved=true;pinch=span()}ui.camV=null});
cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===2){const n=span(),z=Math.max(.6,Math.min(2.4,view.cam.z*n[0]/(pinch?.[0]||n[0])));if(pinch){view.cam.x+=(pinch[1]-view.vw/2)/view.cam.z-(n[1]-view.vw/2)/z;view.cam.y+=(pinch[2]-view.vh/2)/view.cam.z-(n[2]-view.vh/2)/z}view.cam.z=z;pinch=n;clampCam();return}if(ptr.size>2)return;if(!ui.drag)return;const dx=e.clientX-ui.drag.x,dy=e.clientY-ui.drag.y;if(hyp(dx,dy)>(e.pointerType==='touch'?12:7))ui.drag.moved=true;if(ui.drag.moved){view.cam.x=ui.drag.cx-dx/view.cam.z;view.cam.y=ui.drag.cy-dy/view.cam.z;clampCam();const t=performance.now();if(ui.drag.t){const k=Math.max(1,t-ui.drag.t)/1000;ui.drag.vx=(ui.drag.vx||0)*.6-(e.clientX-ui.drag.lx)/k*.4;ui.drag.vy=(ui.drag.vy||0)*.6-(e.clientY-ui.drag.ly)/k*.4}ui.drag.t=t;ui.drag.lx=e.clientX;ui.drag.ly=e.clientY}});
cv.addEventListener('pointerup',up);
cv.addEventListener('pointercancel',up);
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();if(ui.screen!=='game')return;const[a,b]=[(e.clientX-view.vw/2)/view.cam.z+view.cam.x,(e.clientY-view.vh/2)/view.cam.z+view.cam.y];view.cam.z=Math.max(.6,Math.min(2.4,view.cam.z*Math.exp(-e.deltaY*.0012)));view.cam.x=a-(e.clientX-view.vw/2)/view.cam.z;view.cam.y=b-(e.clientY-view.vh/2)/view.cam.z;clampCam()},{passive:false});
mc.addEventListener('pointerdown',e=>{const r=mc.getBoundingClientRect();if(view.mini){view.cam.x=((e.clientX-r.left)/r.width*336-view.mini.ox)/view.mini.k;view.cam.y=((e.clientY-r.top)/r.height*176-view.mini.oy)/view.mini.k;clampCam()}});
$('hud').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.t==='off')tutOff();else if(d.t==='ok'&&TU.cur)tutMark(keyOf(TU.cur.s));if(d.p==='all')runPlan();else if(d.p==='clear')sim.G.units.forEach(u=>u.plan=[]);else if(d.p==='exit')session.planning=false;else if(d.p)runPlan(unit(d.p));const iu=session.sel.length===1?unit(session.sel[0]):null;if(d.k)ui.invSel=d.k;if(d.i==='close')ui.invOpen=false;if(d.i==='cancel')session.mode=null;if(d.f)setFuse(d.f==='1');if(d.i==='use')useItem(iu,ui.invSel);if(d.i==='feed'&&iu){session.mode=session.mode==='feed'?null:'feed';if(session.mode)say(['Choose the dog','Elegí al perro'])}if(d.i==='drop')dropItem(iu,ui.invSel);if(d.g)give(iu,unit(d.g),ui.invSel);if(d.s){SYS[d.s]();if(d.s!=='more'&&['menu','save','load'].includes(d.s))ui.moreOpen=false}if(d.u){if(session.mode==='heal')order(unit(session.sel[0]),{k:'heal',unit:d.u}),session.mode=null;else pick(d.u,e.shiftKey)}if(d.a)skill(d.a);if(!e.detail){}else b.blur()});
$('cards').addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.l)brief(+b.dataset.l)});
$('cont').onclick=()=>{const a=keptGame();if(a)carryOn(a.d,a.key)};
$('mus').onclick=toggleMusic;
$('lang').onclick=()=>{locale.lang=locale.lang==='es'?'en':'es';store.set('lang-v2',locale.lang);drawTitle()};
addEventListener('keydown',e=>{ui.keys[e.key]=1;if(ui.screen!=='game'||!$('dlg').hidden||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase(),h=sim.G.units.filter(u=>!u.npc),u=unit(session.sel[0]);
 if(k>='1'&&k<='5'&&h[+k-1])pick(h[+k-1].id,e.shiftKey);else if('qwe'.includes(k)&&u&&k.length===1){const a=AB[u.k]['qwe'.indexOf(k)];if(a)skill(a)}else if(k==='f'&&u?.k==='j')setFuse(!ui.fuse);else if(k==='c')skill('low');else if(k==='a')skill('all');else if(k===' ')SYS.pause();else if(k==='p')SYS.plan();else if(k==='enter')runPlan();else if(k==='h'||k==='f10')SYS.hl();else if(k==='z'||k==='x')turnView(k==='x'?1:-1);else if(k==='v')SYS.cones();else if(k==='m')toggleMusic();else if(k==='r')skill('loot');else if(k==='i')skill('inv');else if(k==='s')save();else if(k==='l')load();else if(k==='escape'){if(session.mode)session.mode=null;else if(session.planning)session.planning=false;else menu()}else if(!k.startsWith('arrow'))return;e.preventDefault()});
addEventListener('keyup',e=>{delete ui.keys[e.key]});
addEventListener('blur',()=>{for(const k in ui.keys)delete ui.keys[k]});
new ResizeObserver(()=>{if((cv.clientWidth!==view.vw||cv.clientHeight!==view.vh)&&cv.clientWidth){const o=view.vh;size();ui.hudKey='';if(ui.screen==='game'&&sim.G&&o)clampCam()}}).observe(cv);
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;ui.mouse=[e.clientX,e.clientY,e.target===cv];ui.hoverUi=(e.target as Element).closest?.('#hud button')||null},true);
document.addEventListener('pointerleave',e=>{if(e.pointerType==='touch')return;ui.mouse=null;ui.hoverUi=null});
cv.addEventListener('pointerdown',e=>{clearTimeout(press);if(e.pointerType!=='touch'){ui.hoverT=0;return}ui.tipHold=0;const x=e.clientX,y=e.clientY;press=setTimeout(()=>{if(ui.drag&&!ui.drag.moved&&ptr.size===1){ui.mouse=[x,y,false];ui.hoverUi=null;ui.tipHold=3.5;ui.drag.held=true}},430)});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,()=>clearTimeout(press));
}
