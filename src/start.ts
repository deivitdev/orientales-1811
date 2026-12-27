/** Starts the game, from scratch or from a game handed over by the code that had the page before. */
import { frame } from './loop/loop';
import { size } from './render/camera';
import { poster } from './render/poster';
import { carryOn } from './ui/dialogs';
import { age, putAside } from './ui/session';
import { ui } from './ui/state';
import { setScreen } from './ui/title';

export function start(data: any){size();const d=data?.kept??data; // the published version hands it over bare
 if(d?.G&&!d.G.over){if(age(d)==='newer')putAside(d);carryOn(d,data.kept?'game':'auto')}else setScreen('title');document.fonts?.ready.then(()=>ui.screen==='title'&&poster());requestAnimationFrame(frame)}
