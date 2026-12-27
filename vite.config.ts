import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

/** Loads the updater before the game, as a script of its own: a release whose game does not even parse can still be replaced. */
function updater(): Plugin {
  let base = '/';
  return {
    name: 'updater', apply: 'build',
    configResolved(c) { base = c.base },
    buildStart() { this.emitFile({ type: 'chunk', id: 'src/pwa/start.ts', name: 'updates' }) },
    transformIndexHtml: {
      order: 'post',
      handler(_html, { bundle }) {
        const chunk = Object.values(bundle ?? {}).find(c => c.type === 'chunk' && c.facadeModuleId?.endsWith('/src/pwa/start.ts'));
        if (!chunk) throw new Error('The updater is missing from the build');
        return [{ tag: 'script', attrs: { type: 'module', src: base + chunk.fileName }, injectTo: 'head-prepend' }];
      },
    },
  };
}

/** Puts a service worker that removes itself at the address of the real one. */
const retiredWorker = (): Plugin => ({
  name: 'retired-worker', apply: 'build',
  generateBundle() { this.emitFile({ type: 'asset', fileName: 'sw.js', source: readFileSync(new URL('src/pwa/retired-sw.js', import.meta.url)) }) },
});

/** `vite build --mode retire-pwa` makes the same game without offline play, for leaving the PWA. See the README. */
export default defineConfig(({ mode }) => ({
  // the address on GitHub Pages: https://<user>.github.io/orientales-1811/
  base: '/orientales-1811/',
  plugins: mode === 'retire-pwa' ? [retiredWorker()] : [
    updater(),
    VitePWA({
      // a new version waits until src/pwa/update.ts lets it in, so it never interrupts a mission
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['icons/*'],
      manifest: {
        name: 'Orientales 1811',
        short_name: 'Orientales',
        description: 'Juego de sigilo y táctica en tiempo real, ambientado en la Banda Oriental, en 1811 y en 1825.',
        lang: 'es',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#16211c',
        background_color: '#241a2c',
        // relative to the manifest, so they follow `base`
        start_url: './',
        scope: './',
        categories: ['games'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{html,js,css,woff2}', 'licenses/*.txt'],
        // a file that is not in the cache must not turn into the game
        navigateFallbackDenylist: [/\/licenses\//],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  // several tests play minutes of the game, which takes a shared CI machine over the default 5 s
  test: { include: ['tests/**/*.test.ts'], testTimeout: 60_000 },
}));
