/** Heroes, their skills and what each skill needs. */
import type { Text } from '../core/i18n';

export type HeroId = 'g' | 'n' | 's' | 'j' | 'm' | 'z';
export type AbilityId = 'tie' | 'bolas' | 'grab' | 'arrow' | 'call' | 'talk' | 'drug' | 'heal' | 'keg' | 'shot' | 'smoke' | 'sabotage' | 'song' | 'loot' | 'haz' | 'hit' | 'peek' | 'enter' | 'feed' | 'coin';
/** n name, r reach in tiles, t what it is aimed at, d seconds it takes, ic icon path. */
export interface Ability { n: Text; r: number; t?: 'foe' | 'body' | 'unit' | 'spot' | 'loot' | 'dog' | 'work' | null; d: number; ic?: string }

/** n name, r role. Heroes: g gaucho, n tracker, s spy, j gunner, z singer, m messenger. */
export const HERO: Record<HeroId, { n: string; r: Text }>={
 g:{n:'Cimarrón',r:['Gaucho. Ties up guards, throws bolas, carries bodies.','Gaucho. Ata guardias, lanza boleadoras y carga cuerpos.']},
 n:{n:'Ñandú',r:['Charrúa tracker. Swims, shoots arrows, lays smoke, imitates birds.','Rastreador charrúa. Nada, tira con arco, hace humo e imita aves.']},
 s:{n:'Soledad',r:['Spy. Soldiers ignore her, officers do not. Heals.','Espía. Los soldados la ignoran, los oficiales no. Cura.']},
 j:{n:'Joaquín',r:['Free Black gunner. Sabotages without a sound, handles powder, and has a blunderbuss.','Artillero negro liberto. Sabotea sin ruido, maneja la pólvora y lleva un trabuco.']},
 z:{n:'Zorzal',r:['Payador. His guitar gathers soldiers and officers around him. He hurts nobody.','Payador. Su guitarra junta a soldados y oficiales a su alrededor. No lastima a nadie.']},
 m:{n:'Chasque',r:['Messenger. Get him out alive.','Mensajero. Sacalo con vida.']}
};
export const AB: Record<HeroId, AbilityId[]>={g:['tie','bolas','grab'],n:['arrow','call','smoke'],s:['talk','drug','heal'],j:['keg','sabotage','shot'],z:['song'],m:[]};
export const ABI={
 tie:{n:['Tie up','Atar'],r:.95,t:'foe',d:.8,ic:'M6 18c0-8 16-8 16 0s-16 8-16 0M14 12V4M10 24l-4 2M18 24l4 2'},
 bolas:{n:['Bolas','Boleadoras'],r:6,t:'foe',d:.35,ic:'M14 13 6 6M14 13l9-6M14 13v9M6 6m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M23 7m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M14 24m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0'},
 grab:{n:['Carry','Cargar'],r:1,t:'body',d:.4,ic:'M4 20h20M6 15h11a3 3 0 1 0 0-1M14 11V3M10 7l4-4 4 4'},
 arrow:{n:['Arrow','Flecha'],r:8,t:'foe',d:.6,ic:'M5 23 23 5M23 5h-7M23 5v7M5 23l1-6M5 23l6-1'},
 call:{n:['Bird call','Canto de ave'],t:null,ic:'M5 17c4 4 12 3 13-4l5-3-5-1c-1-5-8-5-8 1zM10 21v4M14 21v4'},
 talk:{n:['Distract','Distraer'],r:1.3,t:'foe',d:.1,ic:'M4 5h20v13H13l-6 6v-6H4zM9 10h10M9 14h6'},
 drug:{n:['Drugged caña','Caña con yuyos'],r:1.1,t:'foe',d:.7,ic:'M11 3h6M12 3v7l-4 5v10h12V15l-4-5V3M8 18h12'},
 heal:{n:['Herbs','Yuyos'],r:1.2,t:'unit',d:1.2,ic:'M14 25V11M14 16c-7 0-9-4-9-9 6 0 9 3 9 9M14 12c0-6 4-8 9-8 0 6-3 8-9 8'},
 keg:{n:['Powder keg','Barril'],r:.6,t:'spot',d:1,ic:'M8 5h12c3 6 3 12 0 18H8C5 17 5 11 8 5M6 11h16M6 18h16'},
 shot:{n:['Blunderbuss','Trabuco'],r:6,t:'foe',d:.5,ic:'M3 20l5-6h12l5-3v7l-5-1H11l-3 7zM12 17v3h3'}
} as unknown as Record<AbilityId, Ability>;
ABI.smoke={n:['Smoke arrow','Flecha de humo'],r:7,t:'spot',d:.6,ic:'M4 24 14 14M4 24l1-5M4 24l5-1M13 15c-4-2-2-8 2-7 0-5 8-5 8 0 4 0 4 6 0 7-2 3-8 3-10 0z'};
ABI.sabotage={n:['Sabotage','Sabotear'],r:1.45,t:'work',d:3,ic:'M6 8l16 14M22 8 6 22M6 6m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M22 6m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0'};
ABI.song={n:['Song','Payada'],r:0,d:0,t:null,ic:'M12 12c-3-1-4 2-6 3-4 2-3 9 2 9 4 0 4-3 6-5 1-2 3-3 1-6-1-1-2-1-3-1zM14 14 23 5M21 3l4 4M9 19l1 1'};
/** The carry button while a body is being carried. */
export const DROP={n:['Drop body','Soltar cuerpo'],ic:'M4 24h20M6 19h11a3 3 0 1 0 0-1M14 3v11M9 9l5 5 5-5'};
ABI.loot={n:['Search','Registrar'],r:1.15,t:'loot',d:.8,ic:'M12 5a7 7 0 1 0 .1 0M17 17l7 7'};
ABI.haz={n:['Cause an accident','Provocar accidente'],r:1.45,d:1};
ABI.hit={n:['Knock it down','Voltearlo'],r:7.5,d:.5};
ABI.peek={n:['Peek inside','Espiar adentro'],r:.95,d:.8};
ABI.enter={n:['Go in','Entrar'],r:.95,d:.5};
ABI.feed={n:['Throw charque','Tirar charque'],r:6,t:'dog',d:.35};
ABI.coin={n:['Throw coin','Tirar moneda'],r:8,t:'spot',d:.35};
/** Why a skill cannot be used now. */
export const RSN={inside:['Leave the building first','Primero salí del edificio'],carry:['Put the body down first','Primero soltá el cuerpo'],ammo:['None left','No quedan'],reload:['Reloading','Recargando']};
/** Tiles per second. */
export const SPEED={walk:2.3,run:3.7,low:1.15};
