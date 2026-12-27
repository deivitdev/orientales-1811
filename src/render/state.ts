/** State of the view. Nothing here affects the simulation or is saved. */
import { mkc } from './canvas';

export const view = {
  /** Camera: centre in screen units of the map, and zoom. */
  cam: { x: 0, y: 0, z: 1.3 },
  /** Canvas size in CSS pixels, and device pixels per CSS pixel. */
  vw: 0, vh: 0, dpr: 1,
  /** Drawing resolution and level of effects, both set by loop/resolution. */
  res: 1, quality: 2,
  /** Seconds of animation. */
  clock: 0,
  /** Show every cone, or only that of the guard being watched. */
  conesAll: true, watch: null as string | null,
  /** Outlines loot, objectives and people through walls. */
  highlight: false,
  parts: [] as any[], pings: [] as any[], shake: 0,
  /** Turning the view: the old picture fades out. */
  spin: null as { t: number; d: number } | null,
  /** Cached layers. */
  ground: null as HTMLCanvasElement | null, GX: 0, GY: 0,
  lightC: mkc(1, 1), shC: mkc(1, 1),
  bakedFor: null as unknown,
  mini0: null as HTMLCanvasElement | null, mini: null as { k: number; ox: number; oy: number } | null,
  /** Layers of the title poster. */
  PO: null as any,
  flocks: [] as any[], teros: [] as any[], herd: [] as any[],
};
