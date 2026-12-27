/** The cloud of a smoke arrow, and what shows where a song is heard. */
import { still } from '../core/dom';
import { PI, hash, mix3 } from '../core/math';
import { line } from './canvas';
import { light } from './scenes';
import { puffSp } from './sprites';
import { view } from './state';
import { ready } from '../sim/goals';
import { P, TH, TW } from '../sim/projection';
import { CLOUD, SONG } from '../data/tuning';
import { sim } from '../sim/state';

/** How thick a cloud is: it grows at once, and thins out in its last seconds, so that the player sees the end coming. */
const thick = (t: number) => Math.min(1, (CLOUD.t - t) * 2.5 + .15, t / 2.5 + .1);
const ring = (c: any, p: number[], r: number, col: string, dash: number[]) => { c.beginPath(); c.ellipse(p[0], p[1], r * TW * 1.414, r * TH * 1.414, 0, 0, 7); c.setLineDash(dash); c.lineWidth = 2; c.strokeStyle = col; c.stroke(); c.setLineDash([]) };

export function drawClouds(c: any, on: (x: number, y: number) => boolean): void {
  const { smoke } = sim.G; if (!smoke?.length) return;
  // as light as the hour allows: white by day, grey blue at night
  const tone = mix3(light(), [240, 238, 232], .55).map(v => Math.round(v / 24) * 24).join(), puff = puffSp('smoke' + tone, tone), n = view.quality ? 15 : 8, time = still.matches ? 0 : view.clock;
  for (const s of smoke) {
    const p = P(s.x, s.y), k = thick(s.t); if (!on(p[0]!, p[1]!)) continue;
    ring(c, p, CLOUD.r, `rgba(255,255,255,${.5 * k})`, [5, 6]);
    for (let q = 0; q < n; q++) {
      const a = q * 2.4 + time * (.12 + hash(q) * .1), d = Math.sqrt((q + .5) / n) * CLOUD.r * .92, w = 78 + hash(q * 3) * 46 + Math.sin(time * .9 + q) * 5, x = p[0]! + Math.cos(a) * d * TW * 1.25, y = p[1]! + Math.sin(a) * d * TH * 1.25 - 16 - hash(q * 7) * 22 * k;
      c.globalAlpha = .62 * k; c.drawImage(puff.c, x - w / 2, y - w * .36, w, w * .72);
    }
    c.globalAlpha = 1;
  }
}
/** A note, drawn rather than written so that it looks the same with any font. */
export function note(c: any, x: number, y: number, col: string, k = 1): void {
  for (const [w, ink] of [[4.6 * k, '#16211c'], [1.9 * k, col]] as const) { line(c, x + 3.4 * k, y, x + 3.4 * k, y - 13 * k, w, ink); line(c, x + 3.4 * k, y - 13 * k, x + 9 * k, y - 9.5 * k, w, ink); c.beginPath(); c.ellipse(x, y, 4 * k + (w - 1.9 * k) / 2, 3 * k + (w - 1.9 * k) / 2, -.35, 0, 2 * PI); c.fillStyle = ink; c.fill() }
}
/** Under the people: how far the song reaches. */
export function drawSong(c: any, on: (x: number, y: number) => boolean): void {
  for (const u of sim.G.units) if (u.song! > 0) { const p = P(u.x, u.y), beat = still.matches ? .5 : view.clock * .5 % 1; ring(c, p, SONG.r, 'rgba(255,214,138,.75)', [9, 7]); ring(c, p, SONG.r * beat, `rgba(255,214,138,${.5 * (1 - beat)})`, []) }
}
/** Over the light: where an objective asks for a song, until he sings. */
export function songSpots(c: any, on: (x: number, y: number) => boolean): void {
  for (const o of sim.L.objs) if (o.tune && ready(o) && !sim.G.objs[o.id]!.done && !sim.G.units.some(u => u.song! > 0)) {
    const p = P(o.tune.at[0], o.tune.at[1]); if (!on(p[0]!, p[1]!)) continue;
    ring(c, p, 1.1, '#ffd68a', [5, 5]); note(c, p[0]! - 3, p[1]! - 4 + (still.matches ? 0 : Math.sin(view.clock * 3) * 2), '#ffd68a', 1.5);
  }
}
