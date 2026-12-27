/** Briefing, menu and results. */
import { clampVol } from '../audio/audio';
import { sound } from '../audio/state';
import type { Text } from '../core/i18n';
import type { Campaign } from '../data/campaigns';
import { $, touchy } from '../core/dom';
import { locale, tr } from '../core/i18n';
import { store } from '../core/store';
import { CAMPAIGNS, campaignOf } from '../data/campaigns';
import { DIF } from '../data/difficulty';
import { HIST, W, named } from '../data/history';
import { LV } from '../data/levels';
import { HERO } from '../data/skills';
import { UI } from '../data/texts';
import { figure } from '../render/figures';
import { flagFace } from '../render/props';
import { rule } from '../sim/rules';
import { session, sim } from '../sim/state';
import { KEYS, RULES, RULES2 } from './help';
import { age, autosave, forget, load, play, resume } from './session';
import { ui } from './state';
import { honours } from './results';
import { setScreen } from './title';
import type { Level } from '../sim/types';
import { TU, TUT, tutKeep, tutPick } from './tutorial';

const difPick=()=>`<div class="dif" role="group" aria-label="${tr(['Difficulty','Dificultad'])}"><b>${tr(['Difficulty','Dificultad'])}</b>${DIF.map((d,i)=>`<button data-dif="${i}" aria-pressed="${i===sim.dif}">${tr(d.n)}</button>`).join('')}<p id="difd">${tr(DIF[sim.dif].d)}</p></div>`;
function dialog(html,acts){$('box').innerHTML=html+`<div class="row">${acts.map((a,i)=>`<button id="d${i}" class="${i?'':'go'}">${tr(a[0])}</button>`).join('')}</div>`;$('dlg').hidden=false;acts.forEach((a,i)=>$('d'+i).onclick=()=>{$('dlg').hidden=true;a[1]()});$('box').scrollTop=0;$('d0').focus({preventScroll:true})}
export function brief(i){ui.briefing=true;const l=LV[i];dialog(`<small class="camp">${tr(campaignOf(i).n)}</small><h2>${tr(l.n)}</h2><p>${tr(l.d)}</p>${difPick()}${l.tutorial?tutPick():''}<p>${tr(l.story)}</p><ul>${l.objs.map(o=>`<li>${tr(o.later||o.n)}</li>`).join('')}</ul>${Object.keys(l.named).length?`<h3>${tr(['You face','Te enfrentás a'])}</h3>`:''}${Object.values(l.named).map(k=>foeCard(k,l)).join('')}<p>${Object.keys(l.team).map(k=>`<b>${HERO[k].n}.</b> ${tr(HERO[k].r)}`).join('<br>')}</p>${l.news?`<p><b>${tr(['Watch out.','Ojo.'])}</b> ${tr(l.news)}</p>`:''}<p><b>${tr(['Tip.','Consejo.'])}</b> ${tr(l.tip)}</p><p>${tr(touchy.matches?['The Plan button lines up simultaneous moves; Highlight shows loot, accidents and doors.','Con el botón Planear preparás movimientos simultáneos; con Resaltar ves el botín, los accidentes y las puertas.']:['Press P to plan simultaneous moves, H to see loot, accidents and doors.','Con P planeás movimientos simultáneos y con H ves el botín, los accidentes y las puertas.'])}</p>${l.src?`<p class="src">${tr(['History: ','Historia: '])}${links(l.src)}</p>`:''}${!l.tutorial?'':`<details><summary>${tr(['Rules and controls','Reglas y controles'])}</summary><p>${RULES()}</p><div class="keys">${KEYS()}</div></details>`}`,[[UI.start,()=>{for(const q of TUT)TU.done.delete(q.id);play(i)}],[UI.back,()=>{ui.briefing=false}]]);paintFaces()}
export function menu(){session.paused=true;dialog(`<h2>${tr(UI.how)}</h2><div class="keys">${KEYS()}</div><p>${RULES()}</p><p>${RULES2()}</p><div class="vol"><label for="vm">${tr(['Music volume','Volumen de la música'])}</label><input type="range" id="vm" min="0" max="100" value="${clampVol(sound.vol.m)}"><label for="vs">${tr(['Effects volume','Volumen de los efectos'])}</label><input type="range" id="vs" min="0" max="100" value="${clampVol(sound.vol.s)}"></div>`,[[UI.cont,()=>{session.paused=false;ui.hudKey=''}],[UI.again,()=>play(sim.G.lvl)],[UI.missions,()=>{autosave();setScreen('title')}]]);for(const[i,k]of[['vm','m'],['vs','s']])$(i).oninput=e=>{sound.vol[k]=clampVol(e.target.value);store.set('vol',sound.vol)}}
const links=(s: string[][])=>s.map(q=>`<a href="${W+q[1]}" target="_blank" rel="noopener">${q[0]}</a>`).join(', ');
const face=k=>`<canvas class="face" data-f="${k}" width="180" height="180"></canvas>`;
function paintFaces(){for(const e of document.querySelectorAll<HTMLCanvasElement>('#box .face')){const c=e.getContext('2d'),g=c.createLinearGradient(0,0,0,180);g.addColorStop(0,'#b0765a');g.addColorStop(1,'#4a3346');c.fillStyle=g;c.fillRect(0,0,180,180);if(e.dataset.f==='com'){flagFace(c,'brazil');continue}c.translate(88,300);c.scale(6.1,6.1);figure(c,'h_'+e.dataset.f,false,0,0,1)}}
// a commander whose name the sources do not give gets the flag of the place instead of a made-up face
const foeCard=(k,l: Level)=>{const H=HIST[k];return`<div class="bio">${face(k)}<div><b>${named(k,locale.lang==='es'?1:0)}</b><p>${tr(H.r)}. ${tr(H.b)}</p><p><i>${tr(H.t)}${k==='ros'?'':tr([' Tie him up before an alarm and no reinforcements will come.',' Si lo atás antes de una alarma, no llegan refuerzos.'])}</i></p><p class="src">${tr(['Sources: ','Fuentes: '])}${links(H.src)}</p></div></div>`};
const pages=(t: Text[])=>t.map(p=>`<p>${tr(p)}</p>`).join('');
/** What comes after a mission that was won: the next one, the start of the next campaign, or the end of the story. */
function onward(i: number): any[]{const c=campaignOf(i),next=CAMPAIGNS[CAMPAIGNS.indexOf(c)+1],home=[UI.missions,()=>setScreen('title')];
 if(i<c.to)return[[UI.next,()=>{setScreen('title');brief(i+1)}],home];
 if(c.end)return[[UI.epilogue,()=>{setScreen('title');epilogue(c)}]];
 return next?[[UI.campaign,()=>{setScreen('title');opening(next)}],home]:[home]}
/** The introduction of a campaign is offered on the title once it has been read. */
export function opening(c: Campaign){ui.briefing=true;store.set('read',{...store.get('read',{}),[c.from]:1});dialog(`<h2>${tr(c.n)}</h2>${pages(c.intro||[c.s])}`,[[UI.cont,()=>brief(c.from)],[UI.missions,()=>{ui.briefing=false}]])}
export function epilogue(c: Campaign){ui.briefing=true;dialog(`<small class="camp">${tr(c.n)}</small><h2>${tr(UI.epilogue)}</h2>${pages(c.end!)}`,[[UI.missions,()=>{ui.briefing=false}]])}
/** Carries on with a kept game, or explains why it cannot: its mission has changed since and starts again, or it needs newer code than this and stays as it is. */
export function carryOn(d: any,key?: string){const i=d.G.lvl,old=age(d);if(old==='current'){resume(d);return}
 ui.briefing=true;setScreen('title');
 if(old==='newer'){dialog(`<h2>${tr(['A game from a newer version','Una partida de una versión más nueva'])}</h2><p>${tr(['This copy of the game is older than the one you were playing, and cannot carry on with it. Reload the page to update. Your game stays kept as it is, unless you start a mission here.','Esta copia del juego es más vieja que la que estabas jugando y no puede seguir esa partida. Recargá la página para actualizar. Tu partida queda guardada como está, salvo que empieces una misión acá.'])}</p>`,[[['Reload','Recargar'],()=>location.reload()],[UI.missions,()=>{ui.briefing=false}]]);return}
 if(key)forget(key);dialog(`<h2>${tr(LV[i].n)}</h2><p>${tr(['This mission has changed: there are new abilities and new objectives, and every hero is needed now. The game you had half finished cannot go on, so the mission starts again. Your completed missions and honours are safe.','Esta misión cambió: hay habilidades y objetivos nuevos, y ahora hacen falta todos los héroes. La partida que tenías por la mitad no puede seguir, así que la misión empieza de nuevo. Tus misiones completadas y tus honores siguen guardados.'])}</p>`,[[UI.brief,()=>brief(i)],[UI.missions,()=>{ui.briefing=false}]])}
export function finishScreen(){const o=sim.G.over,i=sim.G.lvl;if(!o.win){dialog(`<h2>${tr(['Mission failed','Misión fallida'])}</h2><p>${tr(o.why)}</p>${difPick()}<p>${tr(['A new difficulty applies when you try the mission again, not to a loaded save.','La nueva dificultad vale al reintentar la misión, no al cargar una partida.'])}</p>`,[[UI.reload,load],[UI.again,()=>play(i)],[UI.missions,()=>setScreen('title')]]);return}
 autosave(); // a finished game is not one to continue
 const H=honours();
 const t=Math.floor(sim.G.t);
 dialog(`<h2>${tr(['Mission accomplished','Misión cumplida'])}</h2><p>${tr(sim.L.fin)}</p><p>${tr(['Time','Tiempo'])} ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}. ${tr(['Guards tied up','Guardias atados'])}: ${sim.G.tied}. ${tr(['Alarms','Alarmas'])}: ${sim.G.alarms}. ${tr(['Difficulty','Dificultad'])}: ${tr(rule().n).toLowerCase()}.</p><ul>${H.map(h=>`<li class="${h[0]?'won':'lost'}">${tr(h[1])}: ${tr(h[0]?['earned','logrado']:['missed','no logrado'])}</li>`).join('')}</ul>`,[...onward(i),[UI.again,()=>play(i)]])}

export function initDialogs(){
$('cards').addEventListener('click',e=>{const b=e.target.closest('button[data-tale]');if(!b)return;const c=CAMPAIGNS[+b.dataset.c];if(b.dataset.tale==='end')epilogue(c);else opening(c)});
$('box').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.dif){sim.dif=+b.dataset.dif;store.set('dif',sim.dif);$('difd').textContent=tr(DIF[sim.dif].d)}else if(b.dataset.tut){TU.on=b.dataset.tut==='1';tutKeep()}else return;for(const q of b.parentNode.querySelectorAll('button'))q.setAttribute('aria-pressed',q===b)});
}
