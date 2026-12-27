/** Shapes of the simulation state. Everything in `Game` is plain data: it is cloned and saved as JSON. */
import type { AbilityId, HeroId } from '../data/skills';
import type { CommanderId } from '../data/history';
import type { ItemId } from '../data/items';
import type { Text } from '../core/i18n';

export type Point = [number, number];
/** x, y, seconds to wait, direction to face. */
export type Waypoint = [x: number, y: number, wait?: number, facing?: number];
/** The original stores flags as 0 and 1; saves keep that form. */
export type Flag = 0 | 1;

/** Something an order can be aimed at. */
export interface Placed { id?: string; x: number; y: number }

/** An order for a hero. Exactly one kind of target is set, or x and y. */
export interface Order {
  k: AbilityId | 'move' | 'use';
  x?: number; y?: number; run?: boolean;
  foe?: string; unit?: string; box?: string; haz?: string; bld?: string; dog?: string; obj?: string;
  /** Waits until every hero of the plan is ready. */
  sync?: Flag;
  /** Overrides the usual duration of the action. */
  dur?: number;
}
export interface Action { k: Order['k']; o: Order; t: number; d: number }

/** Anything that walks along a path. */
export interface Mover { x: number; y: number; ang: number; path: Point[]; ph: number }

export interface Unit extends Mover {
  id: string;
  k: HeroId | 'cart';
  hp: number;
  low: Flag; run: Flag;
  ord: Order | null; act: Action | null;
  queue?: Order[]; plan?: Order[];
  ammo: Partial<Record<AbilityId, number>>;
  inv: Partial<Record<ItemId, number>>;
  cd: number; step: number; rp?: number;
  /** Seconds during which soldiers recognise this hero. */
  blown: number;
  /** Id of the guard being carried. */
  carry: string | null;
  /** Seconds left of extra speed, and of wearing a uniform. */
  fast: number; disg: number;
  /** Id of the house the hero is in. */
  in?: string | null;
  /** Off the map: inside a house, or a cart that arrived. */
  gone?: Flag;
  rdy?: Flag;
  wet?: number; lp?: Point | null;
  /** Carts only. */
  npc?: Flag; go?: Flag;
}

export type FoeKind = 's' | 'o';
export type FoeState = 'patrol' | 'sus' | 'srch' | 'att' | 'back' | 'trk';
export type Down = 'tied' | 'dead' | 'bolas' | 'sleep' | 'out';

export interface Foe extends Mover {
  id: string; ty: FoeKind; named?: CommanderId; loot: ItemId[];
  route: Waypoint[]; ri: number; wait: number;
  st: FoeState;
  /** How sure he is of what he sees, 0 to 1. */
  met: number;
  /** Where he is looking for someone. */
  tx: number; ty2: number;
  tm: number; cd: number; aim: number; shout: number; hold: number; rp: number;
  wary: number; deep: number; at: number; seen: number;
  /** Places to search; the third value is the id of a house. */
  srch: [number, number, string?][] | null;
  help: string | null; talk: string | null;
  down: Down | null; dt: number; dtm: number; missed: number; found: number;
  carried?: Flag; stored?: string | null;
  mark?: number; flee?: number;
  /** Escorts: whom they follow and on which side. */
  esc?: string; slot?: number;
  swp?: number;
  /** Tracks: when he may follow again, whose, and the last one seen. */
  tcd?: number; tu?: string; tn?: number;
}

export interface Dog extends Mover {
  id: string; h: string; hx: number; hy: number;
  st: 'heel' | 'bark' | 'eat';
  met: number; t: number; cd: number; rp: number; tgt: string | null;
  fx?: number | null; fy?: number; yap?: number; lost?: number; calls?: number;
}

export type BoxKind = 'sack' | 'crate' | 'chest';
export interface LootBox { id: string; ty: BoxKind; x: number; y: number; items: ItemId[] }
export type HazardKind = 'cart' | 'wood' | 'wasps' | 'torch';
export interface Hazard { id: string; ty: HazardKind; x: number; y: number; x0: number; y0: number; tx: number; ty2: number; done: Flag; roll: Flag; v: number; burn: number; hit: string[] }
export interface House { id: string; k: 'ranch' | 'chapel'; x0: number; y0: number; x1: number; y1: number; hh: number; x: number; y: number; guard: Flag; items: ItemId[]; known: Flag }
export interface Print { n: number; u: string; x: number; y: number; ang: number; t: number; wet: Flag }
export interface Progress { done: Flag; p: number; go?: Flag }

export interface Game {
  lvl: number; dif: number; t: number;
  units: Unit[]; foes: Foe[]; dogs: Dog[];
  objs: Record<string, Progress>;
  kegs: { x: number; y: number; t: number }[];
  loot: LootBox[]; haz: Hazard[]; bld: House[]; prints: Print[]; pn: number;
  alarm: number; alarms: number; waves: number; kills: number; tied: number; bossTied: Flag;
  over: { win: boolean; why?: Text } | null;
  boom: Point[];
  swarm: { x: number; y: number; t: number } | null;
  /** Seconds left of showing the patrol routes, and the routes. */
  routes: number; lines: { id: string; p: Point[] }[] | null;
  /** When the herd was let loose. */
  herd?: number;
  fed?: Flag; thrown?: Flag;
  /** Time since the end, kept by the frame loop. */
  endT?: number;
}

/** A transient effect for the renderer and the sound. */
export interface Effect { k: string; x?: number; y?: number; tx?: number; ty?: number; me?: Flag; text?: string; c?: string; q?: number }

export type StaticKind = 'ranch' | 'chapel' | 'store' | 'tent' | 'wall' | 'fence' | 'ombu' | 'oven' | 'post' | 'table' | 'keg' | 'gun' | 'cart' | 'fire' | 'beacon' | 'flag' | 'tree' | 'tall';
/** Something that never moves. Capital coordinates are in the current view. */
export interface Static {
  k: StaticKind; x0: number; y0: number; x1: number; y1: number; v?: number; hh?: number;
  X0: number; Y0: number; X1: number; Y1: number;
  /** Drawing: opacity, and openings that let the player see through. */
  al: number; op: number; holes: number[][] | null; poly: Point[] | null;
}

/** A mission as written in data/levels. */
export interface Objective { id: string; x?: number; y?: number; t?: number; blow?: number; exit?: Flag; who?: HeroId[]; need?: string[]; n: Text }
export interface Level {
  n: Text; d: Text; s: Text; story: Text; tip: Text; news?: Text;
  amb: number[]; sun: number[]; sha: number; sky: string; ground: string; flags: Point[];
  /** How far a guard sees, and the time for the swiftness honour. */
  R: number; par: number;
  team: Partial<Record<HeroId, Point>>; ammo: Partial<Record<AbilityId, number>>;
  /** Where reinforcements come from, and the rectangle to reach at the end. */
  barr: Point; exit: [number, number, number, number];
  haz: [ty: HazardKind, x: number, y: number, tx?: number, ty2?: number][];
  /** Commanders by guard index. */
  named: Record<number, CommanderId>; boss: CommanderId; escort: number;
  dogs?: number[];
  inside: Record<string, [guard: Flag, items: ItemId[]]>;
  /** The last value marks a box that needs no path from the start. */
  loot: [ty: BoxKind, x: number, y: number, items: ItemId[], island?: Flag][];
  /** Width, height and random seed of the map. */
  size: [number, number, number];
  carts?: Point[]; dock?: Point;
  foes: [FoeKind, Waypoint[]][];
  objs: Objective[];
  build(m: import('./map').Map2): void;
}
