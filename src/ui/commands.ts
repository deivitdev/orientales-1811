/** What a click, a skill or a system button does. */
import type { AbilityId } from '../data/skills';
import type { Text } from '../core/i18n';
import type { Foe, Order, Unit, Work } from '../sim/types';
import { toggleMusic } from '../audio/audio';
import { sound } from '../audio/state';
import { $, small } from '../core/dom';
import { PI, hyp } from '../core/math';
import { store } from '../core/store';
import { AB, ABI, HERO, RSN } from '../data/skills';
import { center, toWorld, turnView } from '../render/camera';
import { view } from '../render/state';
import { cannot, ready, spot } from '../sim/goals';
import { say } from '../sim/host';
import { order } from '../sim/orders';
import { can } from '../sim/path';
import { TW } from '../sim/projection';
import { blocked, heroesIn, isBoss, okFoe, refuse, unit } from '../sim/rules';
import { session, sim } from '../sim/state';
import { isRuined, works } from '../sim/sabotage';
import { CALL, SONG } from '../data/tuning';
import { dropBody } from '../sim/units';
import { menu } from './dialogs';
import { clearView } from './hud';
import { bldAt, boxAt, canHit, dogAt, hazAt, near } from './picking';
import { load, save } from './session';
import { ui } from './state';

/** The fuse for the next keg, remembered between games. */
export function setFuse(long: boolean){ui.fuse=long;store.set('fuse',long?1:0)}
/** What Joaquín can sabotage around a point, nearest first: an objective, or something else of the place. */
function workNear(x: number,y: number,r: number): Order|null{
 const all=[...sim.L.objs.filter(o=>o.by?.k==='sabotage'&&!sim.G.objs[o.id].done).map(o=>({x:o.x!,y:o.y!,o:{k:'use',obj:o.id} as Order})),...works().map((w,n)=>({x:w.x,y:w.y,n,o:{k:'sabotage',work:n} as Order})).filter(w=>!isRuined(w.n))];
 return all.map(w=>[hyp(w.x-x,w.y-y),w.o] as const).filter(w=>w[0]<r).sort((a,b)=>a[0]-b[0])[0]?.[1]??null}
/** What is left for Joaquín to ruin in this mission, by name. */
const WORK: Record<Work['k'],Text>={arms:['the muskets','los fusiles'],alarm:['the alarm barrel','el barril de alarma']};
const spoils=(): Text[]=>[...sim.L.objs.flatMap(o=>o.by?.k==='sabotage'&&!sim.G.objs[o.id].done&&!(o.later&&!ready(o))?[o.by.of]:[]),...works().flatMap((w,n)=>isRuined(n)?[]:[WORK[w.k]])];
const list=(t: Text[],lang: 0|1,or: string)=>t.map(q=>q[lang]).join(', ').replace(/, ([^,]*)$/,or+'$1');
/** What a click on a guard means for this hero, or null when it only marks him. */
const treat=(u: Unit,f: Foe): AbilityId|null=>u.k==='g'&&okFoe('tie',f)?'tie':okFoe('loot',f)?'loot':u.k==='g'&&f.down?'grab':u.k==='s'&&okFoe('talk',f)?'talk':null;
/** Whether he has something to do with him. Otherwise a guard does not cover the marker he stands on. */
export const canTreat=(u: Unit,f: Foe)=>!!treat(u,f)||u.k==='g'&&!f.down;
export function pick(id,add?){const u=unit(id);if(!u||u.npc)return;if(session.sel.length===1&&session.sel[0]===id)center(u);session.sel=add?[...new Set([...session.sel,id])]:[id];session.mode=null}
export function skill(k){if(k==='all'){session.sel=sim.G.units.filter(u=>!u.npc).map(u=>u.id);session.mode=null;return}if(k==='low'){const us=session.sel.map(unit).filter(u=>!u.gone),l=us.some(u=>u.low)?0:1;us.forEach(u=>{if(!u.carry){u.low=l;u.run=0}});return}
 if(k==='inv'){ui.invOpen=!ui.invOpen;if(ui.invOpen&&small()){$('goals').open=false;ui.moreOpen=false};return}
 const u=unit(session.sel[0]);if(!u||session.sel.length>1||k!=='loot'&&!AB[u.k].includes(k))return;const b=blocked(u,k);if(b){say(b);return}
 if(k==='call'||k==='song'){order(u,{k});if(!session.planning)view.pings.push({x:u.x,y:u.y,l:.5,r:(k==='song'?SONG.r:CALL)*TW,c:'#ffd75e'});session.mode=null;return}
 if(k==='sabotage'){const w=workNear(u.x,u.y,3);if(w){order(u,w);session.mode=null;return}if(!spoils().length){say(['There is nothing left to sabotage here','Acá no queda nada para sabotear']);return}}
 if(k==='grab'){if(u.carry){dropBody(u);return}const f=sim.G.foes.filter(f=>okFoe('grab',f)).sort((a,b)=>hyp(a.x-u.x,a.y-u.y)-hyp(b.x-u.x,b.y-u.y))[0];if(f&&hyp(f.x-u.x,f.y-u.y)<2){order(u,{k,foe:f.id});return}}
 if(k==='loot'){const f=[...sim.G.foes.filter(f=>okFoe('loot',f)),...sim.G.loot.filter(b=>b.items.length)].map((e): [number,any]=>[hyp(e.x-u.x,e.y-u.y),e]).sort((a,b)=>a[0]-b[0])[0];if(f&&f[0]<3){order(u,f[1].ty.length>1?{k,box:f[1].id}:{k,foe:f[1].id});return}}
 session.mode=session.mode===k?null:k;if(session.mode){const t=ABI[k].t;say(t==='loot'?['Choose a body or a bag','Elegí un cuerpo o una bolsa']:t==='foe'?['Choose a guard','Elegí un guardia']:t==='body'?['Choose a body','Elegí un cuerpo']:t==='unit'?['Choose a companion','Elegí un compañero']:t==='work'?['Choose what to ruin: '+list(spoils(),0,' or '),'Elegí qué arruinar: '+list(spoils(),1,' o ')]:k==='smoke'?['Choose where the smoke goes','Elegí adónde va el humo']:['Choose where to put the keg','Elegí dónde poner el barril'])}}
export function click(px: number,py: number,o: { touch?: boolean; run?: boolean; add?: boolean }={}){if(sim.G.over)return;const[wx,wy]=toWorld(px,py),r=(o.touch?33:26)*Math.max(1,view.cam.z),foe=near(sim.G.foes.filter(f=>!f.carried),px,py,20,r),mate=near(sim.G.units.filter(u=>!u.npc&&!u.gone),px,py,20,r),u=session.sel.length===1?unit(session.sel[0]):null;
 const dg=dogAt(px,py,session.mode==='feed'?r*1.5:r*.65),scout=near(sim.G.units.filter(v=>v.k==='scout'),px,py,10,r),goal=(d=1)=>sim.L.objs.find(q=>{const s=q.blow||sim.G.objs[q.id].done?null:spot(q);return s&&hyp(s.x-wx,s.y-wy)<d});
 if(session.mode&&u){const A=ABI[session.mode],k=session.mode;let t=null;if(A.t==='dog'){if(dg&&dg.st!=='eat')t={k,dog:dg.id}}else if(A.t==='foe'||A.t==='body'){if(foe?.named&&(k==='arrow'||k==='shot')){say(['History still needs him: do not kill him','La historia todavía lo necesita: no lo mates']);session.mode=null;return}const b=k==='arrow'&&goal(2);if(b&&b.by?.k==='arrow')t={k,obj:b.id};else if(foe){const no=refuse(k,foe);if(no){say(no);session.mode=null;return}if(okFoe(k,foe))t={k,foe:foe.id}}}else if(A.t==='loot'){const b=boxAt(wx,wy);if(b)t={k,box:b.id};else if(foe&&okFoe(k,foe))t={k,foe:foe.id}}else if(A.t==='unit'){const m=near(sim.G.units.filter(v=>v.k==='scout'||!v.npc&&!v.gone),px,py,15,r);if(m)t={k,unit:m.id}}else if(A.t==='work')t=workNear(wx,wy,1.5);else if(k==='smoke'){const g=sim.L.objs.find(q=>q.by?.k==='smoke'&&!sim.G.objs[q.id].done&&hyp(q.x!-wx,q.y!-wy)<1.3);t={k,x:g?.x??wx,y:g?.y??wy}}else t={k,x:wx,y:wy,...(k==='keg'&&ui.fuse?{long:1}:{})};
  if(!t){say(k==='talk'&&foe?.ty==='o'?['Officers do not fall for it','Los oficiales no caen en eso']:['That is not a valid target','Ese objetivo no sirve']);session.mode=null;return}order(u,t);view.pings.push({x:wx,y:wy,l:.5,c:'#8fc1dc'});if(clearView())ui.invOpen=false;session.mode=null;return}
 if(dg&&!o.run&&u&&!u.carry){if(dg.st==='eat'){say(['The dog is already eating','El perro ya está comiendo']);return}if(!u.inv.charque){say([HERO[u.k].n+' has no charque for the dog',HERO[u.k].n+' no tiene charque para el perro']);return}order(u,{k:'feed',dog:dg.id});view.pings.push({x:dg.x,y:dg.y,l:.5,c:'#c4684a'});return}
 if(mate&&!o.run&&!(session.sel.length===1&&session.sel[0]===mate.id)){pick(mate.id,o.add);return}
 const mark=u&&foe&&!o.run&&!canTreat(u,foe)&&goal(.6);if(foe&&!mark&&!(u?.carry&&goal()?.by)){view.watch=view.watch===foe.id?null:foe.id;if(isBoss(foe)&&!foe.down&&u?.k==='g'){say(["He is too well guarded to be grabbed: bring him down first with bolas, drugged caña or an accident",'A él no se lo agarra así nomás: voltealo primero con boleadoras, caña o un accidente']);return}if(u&&!u.carry){const no=u.k==='g'&&!foe.down&&refuse('tie',foe);if(no){say(no);return}const k=treat(u,foe);if(k){order(u,{k,foe:foe.id});view.pings.push({x:foe.x,y:foe.y,l:.5,c:'#ff6a50'});return}}if(!foe.down)return}
 const hz=hazAt(px,py);if(hz&&u&&!u.carry&&!o.run){if(hz.ty==='wasps'&&!canHit(u)){say(['He needs a coin, an arrow or bolas to knock it down','Necesita una moneda, una flecha o boleadoras para voltearlo']);return}order(u,{k:hz.ty==='wasps'?'hit':'haz',haz:hz.id});view.pings.push({x:hz.x,y:hz.y,l:.5,c:'#6fe0b0'});return}
 const bx=boxAt(wx,wy);if(bx&&u&&!u.carry){order(u,{k:'loot',box:bx.id});view.pings.push({x:bx.x,y:bx.y,l:.5,c:'#e9c04b'});return}
 const ob=scout?sim.L.objs.find(q=>q.by?.k==='heal'&&!sim.G.objs[q.id].done):goal();
 if(ob&&u){const by=ob.by,at=spot(ob)!,o: Order=by?.k==='arrow'?{k:'arrow',obj:ob.id}:by?.k==='heal'?{k:'heal',unit:'scout'}:by?.k==='drug'?{k:'drug',foe:'f'+by.foe}:by?.k==='smoke'?{k:'smoke',x:at.x,y:at.y}:{k:'use',obj:ob.id},no=cannot(u,{...o,obj:ob.id},!session.planning)||(by&&o.k!=='use'?blocked(u,o.k as AbilityId):u.carry&&by?.k!=='bring'?RSN.carry:null);if(no){say(no);return}order(u,o);view.pings.push({x:at.x,y:at.y,l:.5,c:'#8fc1dc'});return}
 const wk=u&&!o.run?workNear(wx,wy,1):null;if(wk&&wk.k==='sabotage'&&u){const no=u.k!=='j'?['Joaquín can ruin this','Esto lo puede arruinar Joaquín'] as [string,string]:blocked(u,'sabotage');if(no)say(no);else order(u,wk);view.pings.push({x:wx,y:wy,l:.5,c:'#6fe0b0'});return}
 const bd=bldAt(px,py);if(bd&&session.sel.length){if(o.run)return;const k=bd.known||heroesIn(bd).length?'enter':'peek';(k==='peek'?session.sel.slice(0,1):session.sel).forEach(i=>order(unit(i),{k,bld:bd.id}));view.pings.push({x:bd.x,y:bd.y,l:.5,c:'#8fc1dc'});return}
 if(wx<0||wy<0||wx>=sim.M.w||wy>=sim.M.h)return;
 session.sel.forEach((id,q)=>{const v=unit(id),n=session.sel.length,a=q/n*2*PI,d=n>1?.75:0;let x=wx+Math.cos(a)*d,y=wy+Math.sin(a)*d;if(!can(Math.floor(x),Math.floor(y),v.k==='n')){x=wx;y=wy}order(v,{k:'move',x,y,run:o.run})});view.pings.push({x:wx,y:wy,l:.5})}
export const SYS={rot(){turnView(1)},more(){ui.moreOpen=!ui.moreOpen},plan(){session.planning=!session.planning;if(session.planning)session.paused=false},pause(){if(session.planning)session.planning=false;else session.paused=!session.paused},hl(){view.highlight=!view.highlight},cones(){view.conesAll=!view.conesAll},save,load,music:toggleMusic,sound(){sound.mute=!sound.mute;store.set('mute',sound.mute)},menu};
