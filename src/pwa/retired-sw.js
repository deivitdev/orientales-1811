/**
 * Service worker for leaving the PWA. Published as sw.js at the address of the old one, it replaces
 * it at once, deletes the game's offline copy and removes itself, so players get the site from the
 * network again. It has no imports: it can be copied by hand to the root of any version of the site.
 *
 * It does not touch open pages. One with a mission keeps running from memory, and reloads by itself
 * at the title screen. Saves are in localStorage and stay.
 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
  // other sites under the same domain have caches too: the names of ours end with the scope
  const names = await caches.keys();
  await Promise.all(names.filter(name => name.endsWith(self.registration.scope)).map(name => caches.delete(name)));
  await self.registration.unregister();
})()));
