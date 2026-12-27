/** Starting, saving, loading and resuming a mission. */
import { $, small, touchy } from '../core/dom';
import { store } from '../core/store';
import { LV } from '../data/levels';
import { AN, PREV } from '../render/anim';
import { center } from '../render/camera';
import { view } from '../render/state';
import { newGame } from '../sim/game';
import { say } from '../sim/host';
import { passages, setMap } from '../sim/map';
import { unit } from '../sim/rules';
import { mend } from '../sim/save';
import { session, sim } from '../sim/state';
import { hud } from './hud';
import { record } from './results';
import { ui } from './state';
import { setScreen } from './title';
import { TU } from './tutorial';

export function play(i){ui.briefing=false;TU.cur=null;TU.pan=0;newGame(i);session.quick=structuredClone(sim.G);if(store.get(OLD,null))forget(OLD);begin()}
export function begin(){session.sel=[sim.G.units[0].id];session.mode=null;view.watch=null;view.parts=[];view.pings=[];session.paused=false;session.planning=false;setScreen('game');view.cam.z=small()?1.15:Math.max(.95,Math.min(1.5,view.vw/900));$('goals').open=!small();ui.moreOpen=false;view.ground=null;hud();center(sim.G.units[0]);ui.camV=null}
export function load(){if(!session.quick)return;const s=structuredClone(session.quick);sim.L=LV[s.lvl];setMap(s.lvl);sim.G=s;passages();view.ground=null;sim.events=[];AN.clear();PREV.clear();session.sel=session.sel.filter(i=>unit(i));if(!session.sel.length)session.sel=[sim.G.units[0].id];session.mode=null;view.parts=[];$('dlg').hidden=true;ui.hudKey='';say(['Loaded','Cargado'])}
export function save(){if(sim.G.over)return;session.quick=structuredClone(sim.G);say(['Saved','Guardado'])}
export function resume(d){owner=d.tab;mend(d.G);if(d.quick)mend(d.quick);session.quick=d.quick||structuredClone(d.G);sim.L=LV[d.G.lvl];setMap(d.G.lvl);sim.G=d.G;passages();AN.clear();PREV.clear();sim.events=[];begin();session.paused=true;say(['Paused: carry on when you are ready','En pausa: seguí cuando quieras'])}
/** Where the game in progress is kept. The published version before the abilities reads and writes 'auto', and would try to carry on with a team
 * it does not know, so newer games never go there: if the site goes back to that version, it does not see them. 'auto' is only read, to
 * explain why its game has to start again, and starting any mission clears it, as it always replaced the game in progress. */
const KEY='game',OLD='auto';
// All tabs share one kept game. It carries the mark of the tab that wrote it, so that a tab whose mission is over only
// forgets its own (or the one it resumed), not the one being played in another tab.
const thisTab=`${performance.timeOrigin}-${performance.now()}`;
let owner: string|undefined=thisTab;
// phones close background tabs, so the game in progress is kept in this browser
/** Which edition of the missions a kept game belongs to. Raise it when a map, a team or an objective changes: the games of an
 * older one start again from the briefing, because what they need may no longer be there. */
const EDITION=2;
const kept=()=>({v:EDITION,G:sim.G,quick:session.quick});
/** The game in progress, handed to other code that takes over the page. Under a name of its own: the version that reads `G` cannot play it. */
export const handOver=()=>({kept:kept()});
/** Which edition a kept game belongs to. A newer one may have missions, people or rules that this code does not know. */
export type Age='older'|'current'|'newer';
export const age=(d: any): Age=>!LV[d.G.lvl]||d.v>EDITION?'newer':d.v===EDITION?'current':'older';
/** The kept game to offer, and where it is. */
export function keptGame(): { key: string; d: any }|null{for(const key of[KEY,OLD]){const d=store.get(key,null);if(d?.G)return{key,d}}return null}
export const forget=(key: string)=>store.set(key,null);
/** Keeps a game that only newer code can play, as it came. */
export const putAside=(d: any)=>store.set(KEY,d);
export function autosave(){record();if(ui.screen==='game'&&sim.G&&!sim.G.over){owner=thisTab;store.set(KEY,{...kept(),tab:owner})}else if(sim.G?.over&&store.get(KEY,null)?.tab===owner)store.set(KEY,null)}

export function initAutosave(){
document.addEventListener('visibilitychange',()=>{if(document.hidden){autosave();if(ui.screen==='game'&&touchy.matches)session.paused=true}});
addEventListener('pagehide',autosave);
}
