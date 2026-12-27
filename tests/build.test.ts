/** What gets published: the normal site, and the one that retires offline play. */
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, expect, it } from 'vitest';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url)), dirs: string[] = [];
const env = process.env.NODE_ENV; process.env.NODE_ENV = 'production'; // as in `npm run build`
afterAll(() => { process.env.NODE_ENV = env });
afterAll(() => dirs.forEach(d => rmSync(d, { recursive: true })));
async function site(mode: string) {
  const outDir = mkdtempSync(join(tmpdir(), 'orientales-')); dirs.push(outDir);
  await build({ root, mode, logLevel: 'silent', build: { outDir, emptyOutDir: true } });
  return { files: readdirSync(outDir, { recursive: true }).map(String), read: (f: string) => readFileSync(join(outDir, f), 'utf8') };
}

it('the site works offline, and the updater is a script of its own before the game', async () => {
  const { files, read } = await site('production'), sw = read('sw.js'), html = read('index.html');
  const updates = files.find(f => /updates-.*\.js$/.test(f))!, game = files.find(f => /index-.*\.js$/.test(f))!;
  expect(html.indexOf(updates)).toBeGreaterThan(0);
  expect(html.indexOf(updates)).toBeLessThan(html.indexOf(game));
  expect(read(updates)).not.toMatch(/\bimport\b/);
  const needed = files.filter(f => /\.(html|css|woff2|png|svg|txt|webmanifest)$/.test(f) || f === updates || f === game);
  for (const f of needed) expect(sw).toContain(`url:"${f}"`);
  expect(needed.filter(f => f.startsWith('licenses/'))).toHaveLength(4);
  expect(sw).not.toMatch(/clientsClaim/);
}, 60_000);

it('the retired site has the same address for its worker, and nothing that installs the app again', async () => {
  const { files, read } = await site('retire-pwa');
  expect(read('sw.js')).toBe(readFileSync(join(root, 'src/pwa/retired-sw.js'), 'utf8'));
  expect(files.filter(f => /webmanifest|workbox|updates/i.test(f) && !f.startsWith('licenses'))).toEqual([]);
  expect(read('index.html')).not.toMatch(/manifest/);
  for (const f of files.filter(f => f.startsWith('assets/') && f.endsWith('.js'))) expect(read(f)).not.toContain('serviceWorker');
}, 60_000);
