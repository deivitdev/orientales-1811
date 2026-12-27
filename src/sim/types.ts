/** Shapes of the simulation state. Everything in `Game` is plain data: it is cloned and saved as JSON. */
import type { AbilityId, HeroId } from '../data/skills';
import type { CommanderId } from '../data/history';
import type { RoleId } from '../data/roles';
import type { SideId } from '../data/sides';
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
  /** A keg with the long fuse. */
  long?: Flag;
  /** Number of the thing to sabotage, in the level's list. */
  work?: number;
}
export interface Action { k: Order['k']; o: Order; t: number; d: number }

/** Anything that walks along a path. */
export interface Mover { x: number; y: number; ang: number; path: Point[]; ph: number }

export interface Unit extends Mover {
  id: string;
  k: HeroId | 'cart' | 'scout';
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
  /** Carts, and the wounded scout: they take no orders. */
  npc?: Flag; go?: Flag;
  /** Seconds left of the song, and of rest before the next one. */
  song?: number; rest?: number; glow?: number;
  /** A bird call he makes as soon as time runs, without stopping what he does. */
  cry?: Flag;
}

export type FoeKind = 's' | 'o';
export type FoeState = 'patrol' | 'sus' | 'srch' | 'att' | 'back' | 'trk';
export type Down = 'tied' | 'dead' | 'bolas' | 'sleep' | 'out';

export interface Foe extends Mover {
  id: string; ty: FoeKind; named?: CommanderId; role?: RoleId; loot: ItemId[];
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
  /** Drawn away from his post by the bird call; only for roles that need it. */
  out?: Flag;
  /** The singer he is listening to, and until when he does not care for another song. */
  tune?: string; deaf?: number;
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
/** at: when it was done, if it does not last. */
export interface Progress { done: Flag; p: number; go?: Flag; at?: number }

export interface Game {
  lvl: number; dif: number; t: number;
  units: Unit[]; foes: Foe[]; dogs: Dog[];
  objs: Record<string, Progress>;
  /** long: a guard may put it out, and cut is how far he has got. */
  kegs: { x: number; y: number; t: number; long?: Flag; cut?: number }[];
  /** Clouds of smoke, and the numbers of the things that were sabotaged. */
  smoke?: { x: number; y: number; t: number }[]; ruined?: number[];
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
  /** The garrison has laid down its arms. */
  yielded?: Flag;
  /** Shots fired, in missions whose bonus honour asks for silence. */
  shots?: number;
  /** Time since the end, kept by the frame loop. */
  endT?: number;
}

/** A transient effect for the renderer and the sound. */
export interface Effect { k: string; x?: number; y?: number; tx?: number; ty?: number; me?: Flag; text?: string; c?: string; q?: number }

export type StaticKind = 'ranch' | 'chapel' | 'store' | 'tent' | 'wall' | 'fence' | 'ombu' | 'oven' | 'post' | 'table' | 'keg' | 'gun' | 'cart' | 'fire' | 'beacon' | 'flag' | 'tree' | 'tall' | 'gate' | 'bell' | 'arms' | 'tar';
/** Something that never moves. Capital coordinates are in the current view. */
export interface Static {
  k: StaticKind; x0: number; y0: number; x1: number; y1: number; v?: number; hh?: number;
  X0: number; Y0: number; X1: number; Y1: number;
  /** Drawing: opacity, and openings that let the player see through. */
  al: number; op: number; holes: number[][] | null; poly: Point[] | null;
}

/**
 * The technique that fulfils an objective, instead of just standing there. Guards are given by their number in the level.
 * - call: Ñandú's bird call at the place; arrow: an arrow shot at the place
 * - heal: herbs for the wounded scout; drug: caña for one guard
 * - smoke: a smoke arrow over the place; `foe` is a guard it drives off to `to`
 * - sabotage: Joaquín, without a sound; `of` is what he ruins
 * - bring: one guard, tied up and alive, left within `r` tiles of the place
 */
export type Technique = { k: 'call' } | { k: 'smoke'; foe?: number; to?: Point } | { k: 'sabotage'; of: Text } | { k: 'arrow' } | { k: 'heal' } | { k: 'drug'; foe: number } | { k: 'bring'; foe: number; r: number };
/**
 * n name; x, y place; t seconds it takes; blow reach of the powder that does it; prop: the thing on the map that stops working with it (a bell, or a beacon that was burning); burns: it goes on smouldering afterwards; who may do it; need objectives that come first.
 * by: the technique. hold: it only advances while Soledad keeps that guard talking. later: the name until `need` is done, when
 * its place is not known either. veil: it only advances under a smoke cloud. tune: it only advances while Zorzal plays within `r` of `at` and
 * each of those guards who is on his feet listens. lasts: it comes undone after so many seconds, saying `shut`, unless what needs it is done by then. regroup: guards, by number, who keep watch at another place from then on. ruins: what else stops working with it. ok: what is said when it is done. why: what is said to a hero who cannot do it like this.
 */
export interface Objective { id: string; x?: number; y?: number; t?: number; blow?: number; prop?: StaticKind; burns?: Flag; exit?: Flag; who?: HeroId[]; need?: string[]; n: Text; by?: Technique; hold?: number; veil?: Flag; tune?: { at: Point; r: number; foes: number[] }; lasts?: number; shut?: Text; regroup?: Record<number, Point>; ruins?: Work['k']; later?: Text; ok?: Text; why?: Text }
/** Something that an objective opens or destroys: the tiles x, y, w, h turn into `then`. */
export interface Passage { obj: string; at: [x: number, y: number, w: number, h: number]; k: 'gate' | 'bridge'; then: string }
/** Something Joaquín can sabotage apart from the objectives: the alarm (no more reinforcements) or the arms (half of the shots fail). */
export interface Work { k: 'alarm' | 'arms'; x: number; y: number }
/** name: what it is. A herd that runs along `way` once the objectives in `after` are done. `stay`: it waits at the end. wait: seconds the mission lasts after that. loud: how far it is heard. */
export interface Herd { n: number; at: Point; way: Point[]; after: string[]; v: number; stay?: Flag; wait?: number; loud?: number; name: Text; say: Text }
/** The fourth honour, when it is not tying up the commander. n result, opt goal in the list. */
export interface Bonus { k: 'silence' | 'alone' | 'prisoners'; v?: number; n: Text; opt: Text }
/** A mission as written in data/levels. */
export interface Level {
  /** Who holds the place: uniforms, flag and names. */
  side: SideId;
  /** Said when everything is done and the garrison lays down its arms, if it does. */
  yields?: Text;
  song: string;
  /** Said when the mission is won. */
  fin: Text;
  /** Sources of the history behind it, as [title, address]. */
  src?: string[][];
  tutorial?: Flag;
  /** Look: night lights and sounds; the light it turns into by the time in `par`; crests on the water; mist from x, over a width, with an opacity. */
  night?: Flag; dawn?: number[]; wave?: string; mist?: [x: number, w: number, a: number];
  /** Names of things that differ from the usual ones. */
  names?: Partial<Record<StaticKind, Text>>;
  /** Objective that lights the signal beacon, when it does not start lit. */
  signal?: string;
  /** Boats that come ashore after an objective, and warships that pass by. */
  boats?: { after: string; to: Point[] }; ships?: number[];
  /** The flag that goes up on this pole at the end. */
  raise?: Point;
  n: Text; d: Text; s: Text; story: Text; tip: Text; news?: Text;
  /** The new idea of the mission, said once at the start. */
  hint?: Text;
  amb: number[]; sun: number[]; sha: number; sky: string; ground: string; flags: Point[];
  /** How far a guard sees, and the time for the swiftness honour. */
  R: number; par: number;
  team: Partial<Record<HeroId, Point>>; ammo: Partial<Record<AbilityId, number>>;
  /** Where reinforcements come from, and the rectangle to reach at the end. */
  barr: Point; exit: [number, number, number, number];
  haz: [ty: HazardKind, x: number, y: number, tx?: number, ty2?: number][];
  /** Commanders by guard index. */
  named: Record<number, CommanderId>; boss?: CommanderId; escort: number;
  /** Guards the story needs, by index. */
  roles?: Record<number, RoleId>;
  /** Until that objective is done, every alarm brings men. In a mission with a commander, not while he is down either. */
  help?: { until: string; come: Text; cut: Text };
  bonus?: Bonus;
  dogs?: number[];
  inside: Record<string, [guard: Flag, items: ItemId[]]>;
  /** The last value marks a box that needs no path from the start. */
  loot: [ty: BoxKind, x: number, y: number, items: ItemId[], island?: Flag][];
  /** Width, height and random seed of the map. */
  size: [number, number, number];
  /** Carts, where they board, and the bends of the road they keep to. */
  carts?: Point[]; dock?: Point; trail?: Point[];
  /** Where the wounded scout waits. */
  scout?: Point; herd?: Herd; passages?: Passage[]; works?: Work[];
  foes: [FoeKind, Waypoint[]][];
  objs: Objective[];
  build(m: import('./map').Map2): void;
}
