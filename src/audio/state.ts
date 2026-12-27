/** State of the audio, and the volumes the player chose. */
import { store } from '../core/store';
import type { Band } from './band';

export const sound = {
  ac: null as any, master: null as any, sfxOut: null as any,
  band: null as Band | null,
  mute: store.get('mute', false),
  music: store.get('music', true),
  vol: store.get('vol', { m: 70, s: 80 }),
};
