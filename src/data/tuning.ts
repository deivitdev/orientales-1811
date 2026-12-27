/** Numbers of the abilities that both the rules and the texts need, so that no text says one thing while the game does another. */
import type { Text } from '../core/i18n';

/** Ñandú's smoke. r radius of the cloud; t seconds it lasts; arm how close one still sees inside it; stir how far away guards notice that it has cleared. */
export const CLOUD = { r: 1.9, t: 12, arm: .8, stir: 6.5 };
/** Zorzal's song. r reach; t seconds it lasts; rest before the next one; deaf how long a listener has had enough; warm how long he has to have played for grace: how long nobody minds the singer after his last note; far longest walk to come and listen; beat seconds between phrases; near how close anybody else has to come for a listener to notice. */
export const SONG = { r: 5, t: 20, rest: 15, deaf: 45, warm: 5, grace: 6, far: 9, beat: 4, near: 2.4 };
/** Joaquín's kegs. Seconds of each fuse, seconds it takes to put one out, and how close a guard has to be. */
export const FUSE = { short: 6, long: 25, cut: 1.5, reach: 1.4 };
/** How far Ñandú's bird call is heard. */
export const CALL = 7;
/** Seconds that other things last. known: how long a disguise put on in front of a guard does not work. */
export const LASTS = { bolas: 16, caña: 40, mate: 30, uniform: 45, known: 5, routes: 90, charque: 30 };

const WORDS: Record<number, Text> = { 5: ['five', 'cinco'], 6: ['six', 'seis'], 25: ['twenty-five', 'veinticinco'] };
/** A number for a sentence that spells it out; in figures if there is no word for it here. */
export const word = (n: number): Text => WORDS[n] ?? [`${n}`, `${n}`];
