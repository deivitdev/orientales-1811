/** Adds window.T with '#debug' in the address. */
import { Band } from './audio/band';
import { SONGS, parseSong } from './audio/songs';
import { sound } from './audio/state';
import { $ } from './core/dom';
import { HIST } from './data/history';
import { ITEMS } from './data/items';
import { LV } from './data/levels';
import { AN, newAnim } from './render/anim';
import { toScr, toWorld, turnView } from './render/camera';
import { figure } from './render/figures';
import { rig } from './render/rig';
import { view } from './render/state';
import { alarm, comb, suspect } from './sim/alert';
import { updDog } from './sim/dogs';
import { newGame, update } from './sim/game';
import { trigger } from './sim/hazards';
import { goIn, inspect, leave } from './sim/houses';
import { dropItem, gain, give, useItem } from './sim/inventory';
import { order, runPlan } from './sim/orders';
import { can, findPath } from './sim/path';
import { P, V, facing } from './sim/projection';
import { foeById, isBoss, unit } from './sim/rules';
import { session, sim } from './sim/state';
import { dropBody } from './sim/units';
import { seesUnit } from './sim/vision';
import { click, skill } from './ui/commands';
import { bldAt, dogAt, hazAt } from './ui/picking';
import { begin, play, resume } from './ui/session';
import { ui } from './ui/state';
import { look } from './ui/tips';
import { NEWS, TU, tutTick } from './ui/tutorial';

export function debugHook(){if(location.hash==='#debug')window.T={NEWS,resume,dogAt,updDog,TU,tutTick,setDif(v){sim.dif=v},skillDrop:dropBody,LV,newGame,update,order,unit,foeById,findPath,can,seesUnit,play,begin,click,skill,toScr,get G(){return sim.G},set G(v){sim.G=v},get L(){return sim.L},get M(){return sim.M},setCam(x,y,z){[view.cam.x,view.cam.y]=P(x,y);view.cam.z=z},setPaused(v){session.paused=v},get quality(){return view.quality},get res(){return [view.res,view.dpr]},get cam(){return {...view.cam}},badAnim:()=>[...AN.values()].filter(a=>Object.values(a).some(v=>typeof v==='number'&&!isFinite(v))).length+'/'+AN.size,rig,newAnim,figure,look,turnView,toWorld,V,get turn(){return facing.turn},get statics(){return sim.M.st},HIST,alarm,isBoss,runPlan,trigger,inspect,goIn,leave,bldAt,hazAt,get planning(){return session.planning},get tip(){return $('tip').hidden?null:$('tip').innerText},ITEMS,useItem,give,dropItem,gain,suspect,comb,get lootOk(){return sim.G.loot.map(b=>[b.id,b.x,b.y,can(b.x|0,b.y|0,1)])},setInv(v,k){ui.invOpen=v;ui.invSel=k},setClock(v){view.clock=v},SONGS,parseSong,get band(){return sound.band},get ac(){return sound.ac},async render(name,sec,tense){const o=new OfflineAudioContext(2,44100*sec,44100),b=new Band(o,o.destination);b.start(name,.05);b.tick(sec-.1,tense);const r=await o.startRendering();return[...r.getChannelData(0)].map(v=>+v.toFixed(4))},clone:()=>structuredClone(sim.G)};}
