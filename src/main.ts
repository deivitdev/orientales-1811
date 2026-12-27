/** Entry point: styles, settings, the wiring between layers, listeners and start. */
import './styles/fonts.css';
import './styles/base.css';
import './styles/title.css';
import './styles/hud.css';
import './styles/tip.css';
import './styles/dialog.css';
import { initAudio } from './audio/audio';
import { $ } from './core/dom';
import { locale } from './core/i18n';
import { store } from './core/store';
import { debugHook } from './debug';
import { AN, PREV } from './render/anim';
import { resetLayers } from './render/camera';
import { dirtyGround } from './render/ground';
import { connectHost } from './sim/host';
import { session, sim } from './sim/state';
import { start } from './start';
import { initDialogs } from './ui/dialogs';
import { initInput } from './ui/input';
import { showMessage } from './ui/messages';
import { initAutosave } from './ui/session';
import { ui } from './ui/state';

locale.lang = store.get('lang-v2', 'es');
sim.dif = [0, 1, 2].includes(store.get('dif', 1)) ? store.get('dif', 1) : 1;

connectHost({
  message: showMessage,
  mapChanged: resetLayers,
  groundChanged: dirtyGround,
  missionReset() { AN.clear(); PREV.clear(); $('msg').className = ''; dirtyGround() },
  forget(id) { AN.delete(id); PREV.delete(id) },
});

// the order matters: listeners on the same target run in the order they are added
initAudio();
initDialogs();
initInput();
initAutosave();

// a page that hosts the game may swap its code while it runs, and hand the game in progress over
const hot = window.claude?.hot;
hot?.snapshot?.(() => ui.screen === 'game' && sim.G ? { G: sim.G, quick: session.quick } : {});
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
debugHook();
