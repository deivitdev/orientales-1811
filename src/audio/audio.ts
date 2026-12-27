/** Audio context, volumes and the choice of music. */
import { Band } from './band';
import { sound } from './state';
import { $ } from '../core/dom';
import { tr } from '../core/i18n';
import { store } from '../core/store';
import { session, sim } from '../sim/state';
import { ui } from '../ui/state';

export const clampVol=v=>Math.max(0,Math.min(100,+v||0));
function audio(){if(!sound.ac){sound.ac=new(window.AudioContext||window.webkitAudioContext)();const cp=sound.ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=4;cp.connect(sound.ac.destination);sound.master=sound.ac.createGain();sound.master.gain.value=0;sound.master.connect(cp);sound.sfxOut=sound.ac.createGain();sound.sfxOut.connect(cp);sound.band=new Band(sound.ac,sound.master);setInterval(conduct,120)}if(sound.ac.state!=='running'&&!document.hidden)sound.ac.resume?.().catch?.(()=>{})}
// picks the theme for the current screen and keeps notes scheduled a little ahead
function conduct(){if(!sound.ac||sound.ac.state!=='running')return;const t=sound.ac.currentTime,want=ui.screen==='title'?(ui.briefing?'brief':'title'):!sim.G?null:sim.G.over?(sim.G.over.win?'win':'lose'):'m'+sim.G.lvl,quiet=ui.screen==='game'&&!sim.G?.over&&(session.paused||session.planning||!$('dlg').hidden);
 sound.sfxOut.gain.setTargetAtTime(clampVol(sound.vol.s)/80,t,.05);sound.master.gain.setTargetAtTime(sound.music?clampVol(sound.vol.m)/70*.8*(quiet?.4:1):0,t,.15);
 if(!sound.music){if(sound.band.name)sound.band.stop(.4);return}if(want&&want!==sound.band.name)sound.band.start(want);if(sound.band.next<t)sound.band.next=t+.05;
 sound.band.tick(t+.45,ui.screen==='game'&&!sim.G.over&&!quiet&&(sim.G.alarm>0||sim.G.foes.some(f=>!f.down&&f.st==='att')))}
export function toggleMusic(){sound.music=!sound.music;store.set('music',sound.music);if(sound.music)audio();musicLabel();ui.hudKey=''}
export function musicLabel(){$('mus').textContent=tr(['Music','Música'])+': '+tr(sound.music?['on','sí']:['off','no']);$('mus').setAttribute('aria-pressed',sound.music)}

export function initAudio(){
for(const e of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(e,()=>{if(sound.music||!sound.mute)audio()},true);
document.addEventListener('visibilitychange',()=>{if(sound.ac)document.hidden?sound.ac.suspend():sound.ac.resume()});
}
