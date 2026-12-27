/** Audio context, volumes and the choice of music. */
import { Band } from './band';
import { isIOS, needsNewContext } from './recovery';
import { sound } from './state';
import { $ } from '../core/dom';
import { tr } from '../core/i18n';
import { store } from '../core/store';
import { session, sim } from '../sim/state';
import { ui } from '../ui/state';

export const clampVol=v=>Math.max(0,Math.min(100,+v||0));
const ios=isIOS(navigator);
/** The page was in the background since the context was made. */
let wasHidden=false,madeAt=0;
let conductor: ReturnType<typeof setInterval>|undefined;
function build(){
 const ac=sound.ac=new(window.AudioContext||window.webkitAudioContext)(),cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=4;cp.connect(ac.destination);
 sound.master=ac.createGain();sound.master.gain.value=0;sound.master.connect(cp);sound.sfxOut=ac.createGain();sound.sfxOut.gain.value=clampVol(sound.vol.s)/80;sound.sfxOut.connect(cp);
 const old=sound.band;sound.band=new Band(ac,sound.master);
 // the same song goes on where it was
 if(old?.name){sound.band.cache=old.cache;sound.band.start(old.name);sound.band.n=old.n}
 wasHidden=false;madeAt=Date.now();conductor??=setInterval(conduct,120)}
const quietly=(change: 'resume'|'suspend'|'close')=>{try{sound.ac[change]?.()?.catch?.(()=>{})}catch{/* an interrupted context may refuse */}};
function audio(){
 if(sound.ac&&!document.hidden&&needsNewContext(sound.ac.state,ios,wasHidden,Date.now()-madeAt)){quietly('close');build()}
 else if(!sound.ac)build();
 if(sound.ac.state!=='running'&&!document.hidden)quietly('resume')}
// picks the theme for the current screen and keeps notes scheduled a little ahead
function conduct(){if(!sound.ac||sound.ac.state!=='running')return;const t=sound.ac.currentTime,want=ui.screen==='title'?(ui.briefing?'brief':'title'):!sim.G?null:sim.G.over?(sim.G.over.win?'win':'lose'):'m'+sim.G.lvl,quiet=ui.screen==='game'&&!sim.G?.over&&(session.paused||session.planning||!$('dlg').hidden);
 sound.sfxOut.gain.setTargetAtTime(clampVol(sound.vol.s)/80,t,.05);sound.master.gain.setTargetAtTime(sound.music?clampVol(sound.vol.m)/70*.8*(quiet?.4:1):0,t,.15);
 if(!sound.music){if(sound.band.name)sound.band.stop(.4);return}if(want&&want!==sound.band.name)sound.band.start(want);if(sound.band.next<t)sound.band.next=t+.05;
 sound.band.tick(t+.45,ui.screen==='game'&&!sim.G.over&&!quiet&&(sim.G.alarm>0||sim.G.foes.some(f=>!f.down&&f.st==='att')))}
export function toggleMusic(){sound.music=!sound.music;store.set('music',sound.music);if(sound.music)audio();musicLabel();ui.hudKey=''}
export function musicLabel(){$('mus').textContent=tr(['Music','Música'])+': '+tr(sound.music?['on','sí']:['off','no']);$('mus').setAttribute('aria-pressed',sound.music)}

export function initAudio(){
// not pointerdown: a touch only allows sound once the finger is lifted
for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,()=>{if(sound.music||!sound.mute)audio()},true);
document.addEventListener('visibilitychange',()=>{if(!sound.ac)return;if(document.hidden){wasHidden=true;quietly('suspend')}else quietly('resume')});
}
