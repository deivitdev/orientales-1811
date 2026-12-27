/** Starts the game, from scratch or from a snapshot. */
import { frame } from './loop/loop';
import { size } from './render/camera';
import { poster } from './render/poster';
import { resume } from './ui/session';
import { ui } from './ui/state';
import { setScreen } from './ui/title';

export function start(d: any){size();if(d?.G&&!d.G.over)resume(d);else setScreen('title');document.fonts?.ready.then(()=>ui.screen==='title'&&poster());requestAnimationFrame(frame)}
