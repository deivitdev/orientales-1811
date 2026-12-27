/** The frame loop: fixed simulation steps with smoothed drawing in between. */
import { $, still } from '../core/dom';
import { adiff, hyp, lerp } from '../core/math';
import { createResolutionGovernor } from './resolution';
import { PREV, animate } from '../render/anim';
import { clampCam, size } from '../render/camera';
import { drain } from '../render/effects';
import { drawPoster } from '../render/poster';
import { render } from '../render/render';
import { ending } from '../render/scenes';
import { view } from '../render/state';
import { update } from '../sim/game';
import { session, sim } from '../sim/state';
import { finishScreen } from '../ui/dialogs';
import { hud } from '../ui/hud';
import { autosave } from '../ui/session';
import { record } from '../ui/results';
import { ui } from '../ui/state';
import { updateTip } from '../ui/tips';
import { tutTick } from '../ui/tutorial';

let last=0,acc=0,saveT=0,level=-1;
const governor=createResolutionGovernor();
function remember(){for(const l of[sim.G.units,sim.G.foes,sim.G.dogs])for(const e of l){const p=PREV.get(e.id);if(p){p[0]=e.x;p[1]=e.y;p[2]=e.ang}else PREV.set(e.id,[e.x,e.y,e.ang])}}
// positions are swapped for in-between ones only while a frame is drawn
function renderSmooth(dt){const k=Math.min(1,acc*30),all=[...sim.G.units,...sim.G.foes,...sim.G.dogs],real=all.map(e=>[e.x,e.y,e.ang]);for(const e of all){const p=PREV.get(e.id);if(p&&hyp(e.x-p[0],e.y-p[1])<1){e.x=lerp(p[0],e.x,k);e.y=lerp(p[1],e.y,k);e.ang=p[2]+adiff(e.ang,p[2])*k}}
 try{const st=stopped()?0:dt;for(const u of sim.G.units)if(!u.npc||u.k==='scout')animate(u,st);for(const f of sim.G.foes)animate(f,st,1);render(dt)}finally{all.forEach((e,i)=>{[e.x,e.y,e.ang]=real[i]})}}
const stopped=()=>session.paused||session.planning||!$('dlg').hidden;
// Lets the governor lower or restore the drawing resolution and the effects. It only measures the game while it runs: a stopped
// one costs less. Trying a mission again or loading a save of it keeps what the governor learnt; another mission does not.
function adapt(dt){if(sim.G.lvl!==level){level=sim.G.lvl;governor.restart()}else if(!stopped())governor.step(dt,devicePixelRatio||1);
 view.quality=governor.quality;if(governor.res!==view.res){view.res=governor.res;size()}}
export function frame(t){requestAnimationFrame(frame);if(t-last<10.5)return; // 120 Hz screens draw at 60 to save battery
 const dt=Math.min(.1,(t-last)/1000||0);last=t;if(ui.screen==='title'&&view.PO&&!document.hidden&&!still.matches){view.clock+=dt;drawPoster()}if(ui.screen!=='game'||!sim.G||document.hidden){$('tip').hidden=true;return}
 const v=620*dt/view.cam.z;if(ui.keys.ArrowLeft)view.cam.x-=v;if(ui.keys.ArrowRight)view.cam.x+=v;if(ui.keys.ArrowUp)view.cam.y-=v;if(ui.keys.ArrowDown)view.cam.y+=v;if(ui.camV){view.cam.x+=ui.camV[0]*dt;view.cam.y+=ui.camV[1]*dt;const k=Math.exp(-5*dt);ui.camV[0]*=k;ui.camV[1]*=k;if(hyp(...ui.camV)<8)ui.camV=null}clampCam();
 if(!stopped()){acc+=dt;while(acc>=1/30){remember();update(1/30);acc-=1/30}}
 record(); // before the ending scene, which the player may not stay to see
 adapt(dt);
 updateTip(dt);drain();tutTick();renderSmooth(dt);hud();if((saveT+=dt)>15){saveT=0;if(!session.paused&&!session.planning)autosave()}if(ui.msgT>0&&(ui.msgT-=dt)<=0)$('msg').className='';
 if(sim.G.over&&$('dlg').hidden){sim.G.endT=(sim.G.endT||0)+dt;if(sim.G.endT>(sim.G.over.win?ending():1.4)){sim.G.endT=-1e9;finishScreen()}}}
