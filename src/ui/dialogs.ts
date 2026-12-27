/** Briefing, menu and results. */
import { clampVol } from '../audio/audio';
import { sound } from '../audio/state';
import { $, touchy } from '../core/dom';
import { tr } from '../core/i18n';
import { store } from '../core/store';
import { DIF } from '../data/difficulty';
import { HIST, W } from '../data/history';
import { LV } from '../data/levels';
import { HERO } from '../data/skills';
import { UI } from '../data/texts';
import { figure } from '../render/figures';
import { rule } from '../sim/rules';
import { session, sim } from '../sim/state';
import { KEYS, RULES, RULES2 } from './help';
import { autosave, load, play } from './session';
import { ui } from './state';
import { prog, setScreen } from './title';
import { TU, TUT, tutKeep, tutOff, tutPick } from './tutorial';

const difPick=()=>`<div class="dif" role="group" aria-label="${tr(['Difficulty','Dificultad'])}"><b>${tr(['Difficulty','Dificultad'])}</b>${DIF.map((d,i)=>`<button data-dif="${i}" aria-pressed="${i===sim.dif}">${tr(d.n)}</button>`).join('')}<p id="difd">${tr(DIF[sim.dif].d)}</p></div>`;
function dialog(html,acts){$('box').innerHTML=html+`<div class="row">${acts.map((a,i)=>`<button id="d${i}" class="${i?'':'go'}">${tr(a[0])}</button>`).join('')}</div>`;$('dlg').hidden=false;acts.forEach((a,i)=>$('d'+i).onclick=()=>{$('dlg').hidden=true;a[1]()});$('box').scrollTop=0;$('d0').focus({preventScroll:true})}
export function brief(i){ui.briefing=true;const l=LV[i];dialog(`<h2>${tr(l.n)}</h2><p>${tr(l.d)}</p>${difPick()}${i?'':tutPick()}<p>${tr(l.story)}</p><ul>${l.objs.map(o=>`<li>${tr(o.n)}</li>`).join('')}</ul><h3>${tr(['You face','Te enfrentás a'])}</h3>${Object.values(l.named).map(foeCard).join('')}<p>${Object.keys(l.team).map(k=>`<b>${HERO[k].n}.</b> ${tr(HERO[k].r)}`).join('<br>')}</p>${l.news?`<p><b>${tr(['Watch out.','Ojo.'])}</b> ${tr(l.news)}</p>`:''}<p><b>${tr(['Tip.','Consejo.'])}</b> ${tr(l.tip)}</p><p>${tr(touchy.matches?['The Plan button lines up simultaneous moves; Highlight shows loot, accidents and doors.','Con el botón Planear preparás movimientos simultáneos; con Resaltar ves el botín, los accidentes y las puertas.']:['Press P to plan simultaneous moves, H to see loot, accidents and doors.','Con P planeás movimientos simultáneos y con H ves el botín, los accidentes y las puertas.'])}</p>${i?'':`<details><summary>${tr(['Rules and controls','Reglas y controles'])}</summary><p>${RULES()}</p><div class="keys">${KEYS()}</div></details>`}`,[[UI.start,()=>{for(const q of TUT)TU.done.delete(q.id);play(i)}],[UI.back,()=>{ui.briefing=false}]]);paintFaces()}
export function menu(){session.paused=true;dialog(`<h2>${tr(UI.how)}</h2><div class="keys">${KEYS()}</div><p>${RULES()}</p><p>${RULES2()}</p><div class="vol"><label for="vm">${tr(['Music volume','Volumen de la música'])}</label><input type="range" id="vm" min="0" max="100" value="${clampVol(sound.vol.m)}"><label for="vs">${tr(['Effects volume','Volumen de los efectos'])}</label><input type="range" id="vs" min="0" max="100" value="${clampVol(sound.vol.s)}"></div>`,[[UI.cont,()=>{session.paused=false;ui.hudKey=''}],[UI.again,()=>play(sim.G.lvl)],[UI.missions,()=>{autosave();setScreen('title')}]]);for(const[i,k]of[['vm','m'],['vs','s']])$(i).oninput=e=>{sound.vol[k]=clampVol(e.target.value);store.set('vol',sound.vol)}}
const face=k=>`<canvas class="face" data-f="${k}" width="180" height="180"></canvas>`;
function paintFaces(){for(const e of document.querySelectorAll<HTMLCanvasElement>('#box .face')){const c=e.getContext('2d'),g=c.createLinearGradient(0,0,0,180);g.addColorStop(0,'#b0765a');g.addColorStop(1,'#4a3346');c.fillStyle=g;c.fillRect(0,0,180,180);c.translate(88,300);c.scale(6.1,6.1);figure(c,'h_'+e.dataset.f,false,0,0,1)}}
const foeCard=k=>{const H=HIST[k];return`<div class="bio">${face(k)}<div><b>${H.n}</b><p>${tr(H.r)}. ${tr(H.b)}</p><p><i>${tr(H.t)}${k==='ros'?'':tr([' Tie him up before an alarm and no reinforcements will come.',' Si lo atás antes de una alarma, no llegan refuerzos.'])}</i></p><p class="src">${tr(['Sources: ','Fuentes: '])}${H.src.map(q=>`<a href="${W+q[1]}" target="_blank" rel="noopener">${q[0]}</a>`).join(', ')}</p></div></div>`};
export function finishScreen(){const o=sim.G.over,i=sim.G.lvl;if(!o.win){dialog(`<h2>${tr(['Mission failed','Misión fallida'])}</h2><p>${tr(o.why)}</p>${difPick()}<p>${tr(['A new difficulty applies when you try the mission again, not to a loaded save.','La nueva dificultad vale al reintentar la misión, no al cargar una partida.'])}</p>`,[[UI.reload,load],[UI.again,()=>play(i)],[UI.missions,()=>setScreen('title')]]);return}
 const H: any[][]=[[!sim.G.kills,['Clemency for the defeated: no enemy killed','Clemencia para los vencidos: ningún enemigo muerto']],[!sim.G.alarms||(sim.L.objs.some(q=>q.blow)&&sim.G.alarms<=1),sim.L.objs.some(q=>q.blow)?['Shadow: at most one alarm','Sombra: una alarma como máximo']:['Shadow: no alarms','Sombra: sin alarmas']],[sim.G.t<sim.L.par,['Swift: under '+sim.L.par/60+' minutes','Veloz: menos de '+sim.L.par/60+' minutos']]],m=(H.push([sim.G.bossTied,['Commander outwitted: tied up','Jefe burlado: quedó atado']]),H.filter(h=>h[0]).length),p=prog();{const old=p[i],by=old?.by||(old?{1:old.m}:{});by[sim.G.dif]=Math.max(m,by[sim.G.dif]||0);p[i]={m:Math.max(m,old?.m||0),by}}if(!i)tutOff();store.set('prog',p);
 const t=Math.floor(sim.G.t),fin=[['The letters ride on to Artigas, and so do the horses.','Las cartas siguen viaje hacia Artigas, y los caballos también.'],['On 18 May 1811 Artigas defeats Posadas at Las Piedras, and Montevideo comes under siege.','El 18 de mayo de 1811 Artigas vence a Posadas en Las Piedras, y Montevideo queda sitiada.'],['The families cross the Uruguay and camp on the far bank, by the Ayuí. The people called this march the Redota.','Las familias cruzan el Uruguay y acampan en la otra orilla, junto al Ayuí. Los paisanos llamaron a esta marcha la Redota.']][i];
 dialog(`<h2>${tr(['Mission accomplished','Misión cumplida'])}</h2><p>${tr(fin)}</p><p>${tr(['Time','Tiempo'])} ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}. ${tr(['Guards tied up','Guardias atados'])}: ${sim.G.tied}. ${tr(['Alarms','Alarmas'])}: ${sim.G.alarms}. ${tr(['Difficulty','Dificultad'])}: ${tr(rule().n).toLowerCase()}.</p><ul>${H.map(h=>`<li class="${h[0]?'won':'lost'}">${tr(h[1])}: ${tr(h[0]?['earned','logrado']:['missed','no logrado'])}</li>`).join('')}</ul>`,[...(i<2?[[UI.next,()=>{setScreen('title');brief(i+1)}]]:[]),[UI.missions,()=>setScreen('title')],[UI.again,()=>play(i)]])}

export function initDialogs(){
$('box').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.dif){sim.dif=+b.dataset.dif;store.set('dif',sim.dif);$('difd').textContent=tr(DIF[sim.dif].d)}else if(b.dataset.tut){TU.on=b.dataset.tut==='1';tutKeep()}else return;for(const q of b.parentNode.querySelectorAll('button'))q.setAttribute('aria-pressed',q===b)});
}
