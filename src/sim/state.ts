/**
 * Shared mutable state lives in plain exported objects:
 * - `sim` (the game) and `session` (what the player is doing with it), here;
 * - `facing` (how the view is turned), in sim/projection;
 * - `view`, in render/state, and the maps `AN` (poses) and `PREV` (last positions), in render/anim;
 * - `ui`, in ui/state, and `TU` (the tutorial), in ui/tutorial;
 * - `sound`, in audio/state, and `locale`, in core/i18n.
 * Only `sim.G` and `session.quick` are saved as the game in progress. Imported bindings are read-only, so modules write `sim.G = …`, never `G = …`.
 * A variable that only one module uses stays a private `let` in that module.
 */
import type { AbilityId } from '../data/skills';
import type { Map2 } from './map';
import type { Effect, Game, Level } from './types';

const unset = null as never; // G, L and M are null until the first mission starts

export const sim = {
  /** The game in progress: everything that is saved. */
  G: unset as Game,
  /** The current level. */
  L: unset as Level,
  /** The current static map, rebuilt from the level. */
  M: unset as Map2,
  /** Transient effects for the renderer and the sound. */
  events: [] as Effect[],
  /** Difficulty for the next mission; the one in progress has its own in G. */
  dif: 1,
};

/** What the player is doing with the game, as opposed to the game itself. */
export const session = {
  /** Ids of the chosen heroes. */
  sel: [] as string[],
  /** The skill waiting for a target. */
  mode: null as AbilityId | null,
  planning: false,
  paused: false,
  /** The last quick save. */
  quick: null as Game | null,
};
