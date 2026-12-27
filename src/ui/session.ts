/** Starting, saving, loading and resuming a mission. */
import { $, small, touchy } from '../core/dom';
import { store } from '../core/store';
import { LV } from '../data/levels';
import { AN, PREV } from '../render/anim';
import { center } from '../render/camera';
import { view } from '../render/state';
import { newGame } from '../sim/game';
import { say } from '../sim/host';
import { setMap } from '../sim/map';
import { unit } from '../sim/rules';
import { mend } from '../sim/save';
import { session, sim } from '../sim/state';
import { hud } from './hud';
import { ui } from './state';
import { setScreen } from './title';
import { TU } from './tutorial';

export function play(i){ui.briefing=false;TU.cur=null;TU.pan=0;newGame(i);session.quick=structuredClone(sim.G);begin()}
export function begin(){session.sel=[sim.G.units[0].id];session.mode=null;view.watch=null;view.parts=[];view.pings=[];session.paused=false;session.planning=false;setScreen('game');view.cam.z=small()?1.15:Math.max(.95,Math.min(1.5,view.vw/900));$('goals').open=!small();ui.moreOpen=false;view.ground=null;hud();center(sim.G.units[0]);ui.camV=null}
export function load(){if(!session.quick)return;const s=structuredClone(session.quick);sim.L=LV[s.lvl];setMap(s.lvl);sim.G=s;view.ground=null;sim.events=[];AN.clear();PREV.clear();session.sel=session.sel.filter(i=>unit(i));if(!session.sel.length)session.sel=[sim.G.units[0].id];session.mode=null;view.parts=[];$('dlg').hidden=true;ui.hudKey='';say(['Loaded','Cargado'])}
export function save(){if(sim.G.over)return;session.quick=structuredClone(sim.G);say(['Saved','Guardado'])}
export function resume(d){owner=d.tab;mend(d.G);if(d.quick)mend(d.quick);session.quick=d.quick||structuredClone(d.G);sim.L=LV[d.G.lvl];setMap(d.G.lvl);sim.G=d.G;AN.clear();PREV.clear();sim.events=[];begin();session.paused=true;say(['Paused: carry on when you are ready','En pausa: seguí cuando quieras'])}
// All tabs share one kept game. It carries the mark of the tab that wrote it, so that a tab whose mission is over only
// forgets its own (or the one it resumed), not the one being played in another tab.
const thisTab=`${performance.timeOrigin}-${performance.now()}`;
let owner: string|undefined=thisTab;
// phones close background tabs, so the game in progress is kept in this browser
export function autosave(){if(ui.screen==='game'&&sim.G&&!sim.G.over){owner=thisTab;store.set('auto',{G:sim.G,quick:session.quick,tab:owner})}else if(sim.G?.over&&store.get('auto',null)?.tab===owner)store.set('auto',null)}

export function initAutosave(){
document.addEventListener('visibilitychange',()=>{if(document.hidden){autosave();if(ui.screen==='game'&&touchy.matches)session.paused=true}});
addEventListener('pagehide',autosave);
}
