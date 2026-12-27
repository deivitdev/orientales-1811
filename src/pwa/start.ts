/**
 * Entry point of its own, which vite.config.ts puts before the game. It imports nothing from the game and reads the
 * screen from the page, so a release that fails to start can still be replaced by its fix.
 */
import { followUpdates } from './update';

const hidden = (id: string) => document.getElementById(id)?.hidden !== false;

if ('serviceWorker' in navigator) {
  const updates = followUpdates({
    container: navigator.serviceWorker,
    url: `${import.meta.env.BASE_URL}sw.js`,
    scope: import.meta.env.BASE_URL,
    // the page starts on the title, and stays there when the game cannot start
    idle: () => hidden('hud') && hidden('dlg'),
    online: () => navigator.onLine,
    reload: () => location.reload(),
    now: () => Date.now(),
  });
  const register = () => updates.register().catch(e => console.warn('Offline mode is not available', e));
  if (document.readyState === 'complete') register(); else addEventListener('load', register);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updates.visible() });
  setInterval(updates.check, 1000);
}
