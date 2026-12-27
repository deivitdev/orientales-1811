/** Tutorial (in the mission that has it): one hint at a time, only when it is useful. */
import { $, small, touchy } from '../core/dom';
import { tr } from '../core/i18n';
import { hyp } from '../core/math';
import { store } from '../core/store';
import { view } from '../render/state';
import { ready } from '../sim/goals';
import { tileOf } from '../sim/path';
import { unit } from '../sim/rules';
import { session, sim } from '../sim/state';
import { ui } from './state';

export const TU={on:!store.get('tut',{}).off,done:new Set(store.get('tut',{}).done||[]),cur:null,pan:0};
export const tutKeep=()=>store.set('tut',{off:TU.on?0:1,done:[...TU.done]});
export function tutOff(){TU.on=false;TU.cur=null;tutKeep()}
export const tutPick=()=>`<div class="dif"><b>${tr(['Tutorial','Tutorial'])}</b><button data-tut="1" aria-pressed="${TU.on}">${tr(['On','Sí'])}</button><button data-tut="0" aria-pressed="${!TU.on}">${tr(['Off','No'])}</button></div>`;
const team=()=>sim.G.units.filter(u=>!u.npc&&!u.gone&&u.hp>0),closest=(list,from,r)=>{let b=null;for(const e of list)for(const u of from){const d=hyp(e.x-u.x,e.y-u.y);if(d<r){r=d;b=e}}return b},tap=(a,b)=>touchy.matches?a:b;
const hidden1=f=>f.down&&(f.stored||!f.carried&&tileOf(f)==='t');
// on(): what the hint points at (or true); done(target): the player has done it; ui: button to highlight
export const TUT=[
 {id:'alarm',on:()=>sim.G.alarm>0,done:(c?: any)=>c&&sim.G.alarm<=0,t:()=>['The alarm went off! Get away and crawl into the tall grass until they calm down.','¡Sonó la alarma! Alejate y escondete agachado en el pajonal hasta que se calmen.']},
 {id:'smoke',ui:'[data-a=smoke]',on:()=>{const o=sim.L.objs.find(o=>o.by?.k==='smoke');return o&&unit('n')?.hp!>0&&ready(o)&&!sim.G.objs[o.id].done&&{x:o.x,y:o.y}},done:()=>{const o=sim.L.objs.find(o=>o.by?.k==='smoke');return !o||sim.G.objs[o.id].done},t:()=>['The corral is open, but not for long. Choose Ñandú, and lay a smoke arrow behind the horses.','El corral está abierto, pero no por mucho tiempo. Elegí a Ñandú y tirá una flecha de humo detrás de los caballos.']},
 {id:'move',on:()=>true,done:()=>hyp(sim.G.units[0].x-sim.L.team.g[0],sim.G.units[0].y-sim.L.team.g[1])>1.2,t:()=>tap(['Tap the ground to move Cimarrón. A double tap makes him run, but running is noisy.','Tocá el suelo para mover a Cimarrón. Con doble toque corre, pero hace ruido.'],['Click the ground to move Cimarrón. A double click makes him run, but running is noisy.','Hacé clic en el suelo para mover a Cimarrón. Con doble clic corre, pero hace ruido.'])},
 {id:'pan',on:()=>true,done:()=>TU.pan,t:()=>tap(['Drag with one finger to look around, and use two to zoom.','Arrastrá con un dedo para recorrer el mapa y usá dos para acercar.'],['Drag the map to look around, and use the wheel to zoom.','Arrastrá el mapa para recorrerlo y usá la rueda para acercar.'])},
 {id:'low',ui:'[data-a=low]',on:()=>true,done:()=>team().some(u=>u.low),t:()=>['Crawl: guards then see you only in the bright half of their cone, and not at all in tall grass.','Agachate: así te ven solo en la mitad clara del cono, y en el pajonal no te ven.']},
 {id:'team',ui:'[data-u=n]',on:()=>true,done:()=>session.sel.includes('n'),t:()=>['Ñandú is on your side too. Choose him: he swims, his arrows are silent, and his smoke stops anyone from seeing.','Ñandú también es tuyo. Elegilo: sabe nadar, sus flechas no hacen ruido y su humo no deja ver.']},
 {id:'hl',ui:'[data-s=hl]',on:()=>true,done:()=>view.highlight,t:()=>['Highlight shows loot, accidents and doors. Turn it on whenever you are unsure.','Resaltar muestra el botín, los accidentes y las puertas. Usalo cuando no sepas qué hacer.']},
 {id:'loot',on:()=>closest(sim.G.loot.filter(b=>b.items.length),team(),7),done:(c?: any)=>c&&c.items&&!c.items.length,t:()=>tap(['There is loot here. Tap it to pick it up.','Acá hay botín. Tocalo para agarrarlo.'],['There is loot here. Click it to pick it up.','Acá hay botín. Hacé clic para agarrarlo.'])},
 {id:'tie',on:()=>{const g=unit('g');return g&&!g.carry&&closest(sim.G.foes.filter(f=>!f.down&&!f.named&&!f.esc),[g],10)},done:()=>sim.G.tied>0,t:()=>tap(['Cimarrón ties guards up from behind. Crawl, wait until this one looks away, and tap him.','Cimarrón ata a los guardias por atrás. Agachate, esperá a que este mire a otro lado y tocalo.'],['Cimarrón ties guards up from behind. Crawl, wait until this one looks away, and click him.','Cimarrón ata a los guardias por atrás. Agachate, esperá a que este mire a otro lado y hacele clic.'])},
 {id:'body',ui:'[data-a=grab]',on:()=>{const g=unit('g');return g?.carry?true:g&&closest(sim.G.foes.filter(f=>f.down&&!hidden1(f)),[g],8)},done:()=>sim.G.foes.some(hidden1),t:()=>unit('g')?.carry?['Now walk into the tall grass and drop him there.','Ahora llevalo hasta el pajonal y soltalo ahí.']:['If they find him, they will sound the alarm. Carry him with Cimarrón and hide him in the tall grass.','Si lo encuentran, dan la alarma. Cargalo con Cimarrón y escondelo en el pajonal.']},
 {id:'coin',ui:'[data-a=inv]',on:()=>{const h=team().filter(u=>u.inv.coin);return sim.G.tied>0&&!!closest(sim.G.foes.filter(f=>!f.down&&f.st==='patrol'),h,10)},done:()=>sim.G.thrown,t:()=>['Coins distract. Open the inventory, throw one, and the guards nearby will go and look.','Las monedas distraen. Abrí el inventario, tirá una y los guardias cercanos van a mirar.']},
 {id:'haz',on:()=>closest(sim.G.haz.filter(h=>!h.done),team(),7),done:()=>sim.G.haz.some(h=>h.done),t:c=>c?.ty==='wasps'?['A wasp nest. Knock it down from afar with a coin or an arrow, and the guards below will flee.','Un camoatí. Voltealo de lejos con una moneda o una flecha, y los guardias de abajo salen corriendo.']:c?.ty==='wood'?['These logs are loose. Set them rolling when a guard walks by: it looks like an accident.','Estos troncos están sueltos. Hacelos rodar cuando pase un guardia: parece un accidente.']:['This cart is loose. Push it when a guard walks by: it looks like an accident.','Esta carreta está suelta. Empujala cuando pase un guardia: parece un accidente.']},
 {id:'house',on:()=>closest(sim.G.bld.filter(b=>!b.known),team(),6),done:()=>sim.G.bld.some(b=>b.known),t:()=>tap(['You can go inside. The first tap peeks in, and the second one enters.','Podés entrar. Con el primer toque espiás y con el segundo entrás.'],['You can go inside. The first click peeks in, and the second one enters.','Podés entrar. Con el primer clic espiás y con el segundo entrás.'])},
 {id:'plan',ui:'[data-s=plan]',on:()=>sim.G.tied>0,done:()=>session.planning,t:()=>['Plan stops time: give each hero an order and run them all together.','Planear detiene el tiempo: dale una orden a cada héroe y ejecutalas todas juntas.']}];
// shown once each, whatever the tutorial setting
export const NEWS=[
 {id:'idea',key:()=>'idea'+sim.G.lvl,on:()=>sim.L.hint,done:()=>sim.L.objs.some(o=>sim.G.objs[o.id].done),t:()=>sim.L.hint},
 {id:'dog',on:()=>closest(sim.G.dogs.filter(d=>d.st!=='eat'),team(),8),done:()=>sim.G.fed,t:()=>tap(['A guard dog. It smells you inside its circle, even in tall grass. Tap it to throw it charque.','Un perro de guardia. Te huele dentro de su círculo, aun en el pajonal. Tocalo para tirarle charque.'],['A guard dog. It smells you inside its circle, even in tall grass. Click it to throw it charque.','Un perro de guardia. Te huele dentro de su círculo, aun en el pajonal. Hacele clic para tirarle charque.'])},
 {id:'print',on:()=>sim.G.prints.length>3,done:(c?: any)=>c&&!sim.G.prints.length,t:()=>['You are leaving footprints. Guards follow them, so cross the road quickly or mislead them.','Estás dejando huellas y los guardias las siguen. Cruzá rápido el camino, o usalas para despistarlos.']}];
/** key: what is remembered as done, when it is not the same in every mission. */
interface Hint { id: string; key?: () => string; ui?: string; on: () => any; done: (c?: any) => any; t: (c?: any) => any }
export const keyOf=(s: Hint)=>s.key?.()??s.id;
export function tutMark(id){TU.done.add(id);TU.cur=null;tutKeep()}
export function tutTick(){const list: Hint[]=sim.L.tutorial?TUT:NEWS;if(!TU.on&&sim.L.tutorial||sim.G.over){TU.cur=null;return}if(ui.drag?.moved||ui.camV||Object.keys(ui.keys).some(k=>k.startsWith('Arrow')))TU.pan=1;
 const cur=TU.cur;if(cur){if(cur.s.done(cur.c))tutMark(keyOf(cur.s));else{const c=cur.s.on();if(c)cur.c=c;else TU.cur=null}}
 if(TU.cur&&(TU.cur.s.id==='alarm'||sim.G.alarm<=0))return;
 for(const s of list){if(TU.done.has(keyOf(s)))continue;if(s===TU.cur?.s)return;if(s.done()){TU.done.add(keyOf(s));continue}const c=s.on();if(c){TU.cur={s,c};return}}}
// kept out of the way of the bag, the aiming bar and the open goals on a phone
export const tutShown=()=>TU.cur&&!session.planning&&!(small()&&(ui.invOpen||session.mode||ui.moreOpen||$('goals').open))?tr(TU.cur.s.t(TU.cur.c)):'';
export function tutHtml(){const e=$('tut'),t=tutShown();e.hidden=!t;if(!t)return;e.innerHTML=`<p>${t}</p><div><button data-t="ok">${tr(['Got it','Entendido'])}</button>${!sim.L.tutorial?'':`<button data-t="off">${tr(['Skip tutorial','Saltar tutorial'])}</button>`}</div>`;if(TU.cur.s.ui)$('hud').querySelector(TU.cur.s.ui)?.classList.add('point')}
