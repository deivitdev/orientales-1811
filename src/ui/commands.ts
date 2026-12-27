/** What a click, a skill or a system button does. */
import type { HeroId } from '../data/skills';
import { toggleMusic } from '../audio/audio';
import { sound } from '../audio/state';
import { $, small } from '../core/dom';
import { PI, hyp } from '../core/math';
import { store } from '../core/store';
import { AB, ABI, HERO, RSN } from '../data/skills';
import { center, toWorld, turnView } from '../render/camera';
import { view } from '../render/state';
import { noise } from '../sim/alert';
import { say } from '../sim/host';
import { order } from '../sim/orders';
import { can } from '../sim/path';
import { TW } from '../sim/projection';
import { blocked, fx, heroesIn, isBoss, okFoe, unit } from '../sim/rules';
import { session, sim } from '../sim/state';
import { dropBody } from '../sim/units';
import { menu } from './dialogs';
import { clearView } from './hud';
import { bldAt, boxAt, canHit, dogAt, hazAt, near } from './picking';
import { load, save } from './session';
import { ui } from './state';

export function pick(id,add){const u=unit(id);if(!u||u.npc)return;if(session.sel.length===1&&session.sel[0]===id)center(u);session.sel=add?[...new Set([...session.sel,id])]:[id];session.mode=null}
export function skill(k){if(k==='all'){session.sel=sim.G.units.filter(u=>!u.npc).map(u=>u.id);session.mode=null;return}if(k==='low'){const us=session.sel.map(unit).filter(u=>!u.gone),l=us.some(u=>u.low)?0:1;us.forEach(u=>{if(!u.carry){u.low=l;u.run=0}});return}
 if(k==='inv'){ui.invOpen=!ui.invOpen;if(ui.invOpen&&small()){$('goals').open=false;ui.moreOpen=false};return}
 const u=unit(session.sel[0]);if(!u||session.sel.length>1||k!=='loot'&&!AB[u.k].includes(k))return;const b=blocked(u,k);if(b){say(b);return}
 if(k==='call'){fx('call');noise(u.x,u.y,7,1);view.pings.push({x:u.x,y:u.y,l:.5,r:7*TW,c:'#ffd75e'});return}
 if(k==='grab'){if(u.carry){dropBody(u);return}const f=sim.G.foes.filter(f=>okFoe('grab',f)).sort((a,b)=>hyp(a.x-u.x,a.y-u.y)-hyp(b.x-u.x,b.y-u.y))[0];if(f&&hyp(f.x-u.x,f.y-u.y)<2){order(u,{k,foe:f.id});return}}
 if(k==='loot'){const f=[...sim.G.foes.filter(f=>okFoe('loot',f)),...sim.G.loot.filter(b=>b.items.length)].map((e): [number,any]=>[hyp(e.x-u.x,e.y-u.y),e]).sort((a,b)=>a[0]-b[0])[0];if(f&&f[0]<3){order(u,f[1].ty.length>1?{k,box:f[1].id}:{k,foe:f[1].id});return}}
 session.mode=session.mode===k?null:k;if(session.mode){const t=ABI[k].t;say(t==='loot'?['Choose a body or a bag','Elegí un cuerpo o una bolsa']:t==='foe'?['Choose a guard','Elegí un guardia']:t==='body'?['Choose a body','Elegí un cuerpo']:t==='unit'?['Choose a companion','Elegí un compañero']:['Choose where to put the keg','Elegí dónde poner el barril'])}}
export function click(px: number,py: number,o: { touch?: boolean; run?: boolean; add?: boolean }={}){if(sim.G.over)return;const[wx,wy]=toWorld(px,py),r=(o.touch?33:26)*Math.max(1,view.cam.z),foe=near(sim.G.foes.filter(f=>!f.carried),px,py,20,r),mate=near(sim.G.units.filter(u=>!u.npc&&!u.gone),px,py,20,r),u=session.sel.length===1?unit(session.sel[0]):null;
 const dg=dogAt(px,py,session.mode==='feed'?r*1.5:r*.65);
 if(session.mode&&u){const A=ABI[session.mode],k=session.mode;let t=null;if(A.t==='dog'){if(dg&&dg.st!=='eat')t={k,dog:dg.id}}else if(A.t==='foe'||A.t==='body'){if(foe?.named&&(k==='arrow'||k==='shot')){say(['History still needs him: do not kill him','La historia todavía lo necesita: no lo mates']);session.mode=null;return}if(foe&&okFoe(k,foe))t={k,foe:foe.id}}else if(A.t==='loot'){const b=boxAt(wx,wy);if(b)t={k,box:b.id};else if(foe&&okFoe(k,foe))t={k,foe:foe.id}}else if(A.t==='unit'){if(mate)t={k,unit:mate.id}}else t={k,x:wx,y:wy};
  if(!t){say(k==='talk'&&foe?.ty==='o'?['Officers do not fall for it','Los oficiales no caen en eso']:['That is not a valid target','Ese objetivo no sirve']);session.mode=null;return}order(u,t);view.pings.push({x:wx,y:wy,l:.5,c:'#8fc1dc'});if(clearView())ui.invOpen=false;session.mode=null;return}
 if(dg&&!o.run&&u&&!u.carry){if(dg.st==='eat'){say(['The dog is already eating','El perro ya está comiendo']);return}if(!u.inv.charque){say([HERO[u.k].n+' has no charque for the dog',HERO[u.k].n+' no tiene charque para el perro']);return}order(u,{k:'feed',dog:dg.id});view.pings.push({x:dg.x,y:dg.y,l:.5,c:'#c4684a'});return}
 if(mate&&!o.run&&!(session.sel.length===1&&session.sel[0]===mate.id)){pick(mate.id,o.add);return}
 if(foe){view.watch=view.watch===foe.id?null:foe.id;if(isBoss(foe)&&!foe.down&&u?.k==='g'){say(["He is too well guarded to be grabbed: bring him down first with bolas, drugged caña or an accident",'A él no se lo agarra así nomás: voltealo primero con boleadoras, caña o un accidente']);return}if(u&&!u.carry){const k=u.k==='g'&&okFoe('tie',foe)?'tie':okFoe('loot',foe)?'loot':u.k==='g'&&foe.down?'grab':u.k==='s'&&okFoe('talk',foe)?'talk':null;if(k){order(u,{k,foe:foe.id});view.pings.push({x:foe.x,y:foe.y,l:.5,c:'#ff6a50'});return}}if(!foe.down)return}
 const hz=hazAt(px,py);if(hz&&u&&!u.carry&&!o.run){if(hz.ty==='wasps'&&!canHit(u)){say(['He needs a coin, an arrow or bolas to knock it down','Necesita una moneda, una flecha o boleadoras para voltearlo']);return}order(u,{k:hz.ty==='wasps'?'hit':'haz',haz:hz.id});view.pings.push({x:hz.x,y:hz.y,l:.5,c:'#6fe0b0'});return}
 const bx=boxAt(wx,wy);if(bx&&u&&!u.carry){order(u,{k:'loot',box:bx.id});view.pings.push({x:bx.x,y:bx.y,l:.5,c:'#e9c04b'});return}
 const ob=sim.L.objs.find(q=>q.x&&!q.blow&&!sim.G.objs[q.id].done&&!(q.id==='carts'&&sim.G.objs.carts.go)&&hyp(q.x-wx,q.y-wy)<1);
 if(ob&&u){if(ob.need&&!ob.need.every(n=>sim.G.objs[n].done)){say(['First destroy the battery and free the raft','Primero volá la batería y soltá la balsa']);return}if(ob.who&&!ob.who.includes(u.k as HeroId)){say([HERO[ob.who[0]].n+' has to do this',HERO[ob.who[0]].n+' tiene que hacer esto']);return}if(u.carry){say(RSN.carry);return}order(u,{k:'use',obj:ob.id});view.pings.push({x:ob.x,y:ob.y,l:.5,c:'#8fc1dc'});return}
 const bd=bldAt(px,py);if(bd&&session.sel.length){if(o.run)return;const k=bd.known||heroesIn(bd).length?'enter':'peek';(k==='peek'?session.sel.slice(0,1):session.sel).forEach(i=>order(unit(i),{k,bld:bd.id}));view.pings.push({x:bd.x,y:bd.y,l:.5,c:'#8fc1dc'});return}
 if(wx<0||wy<0||wx>=sim.M.w||wy>=sim.M.h)return;
 session.sel.forEach((id,q)=>{const v=unit(id),n=session.sel.length,a=q/n*2*PI,d=n>1?.75:0;let x=wx+Math.cos(a)*d,y=wy+Math.sin(a)*d;if(!can(Math.floor(x),Math.floor(y),v.k==='n')){x=wx;y=wy}order(v,{k:'move',x,y,run:o.run})});view.pings.push({x:wx,y:wy,l:.5})}
export const SYS={rot(){turnView(1)},more(){ui.moreOpen=!ui.moreOpen},plan(){session.planning=!session.planning;if(session.planning)session.paused=false},pause(){if(session.planning)session.planning=false;else session.paused=!session.paused},hl(){view.highlight=!view.highlight},cones(){view.conesAll=!view.conesAll},save,load,music:toggleMusic,sound(){sound.mute=!sound.mute;store.set('mute',sound.mute)},menu};
