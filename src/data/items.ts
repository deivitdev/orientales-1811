/** Items that can be carried. */
import type { Text } from '../core/i18n';
import type { AbilityId, HeroId } from './skills';
import { LASTS } from './tuning';

export type ItemId = 'charque' | 'mate' | 'coin' | 'uniform' | 'orders' | 'arrows' | 'bolas' | 'cana' | 'powder' | 'straw';
/** n name, d description, ic icon path, c colour; ab and q: the skill it refills and by how much. */
export interface Item { n: Text; d: Text; ic: string; c: string; own?: HeroId; ab?: AbilityId; q?: number }

// Items. own = hero whose skill it refills straight away
export const ITEMS: Record<ItemId, Item>={
 charque:{n:['Charque','Charque'],d:['Dried beef. Recovers 1 health, and keeps a guard dog busy.','Carne seca. Recupera 1 de salud y entretiene a los perros.'],ic:'M5 18c2-9 9-13 17-12-1 9-7 15-15 15zM9 17l9-7M12 19l7-6',c:'#c4684a'},
 mate:{n:['Mate','Mate'],d:[`Walk and run faster for ${LASTS.mate} seconds.`,`Caminás y corrés más rápido por ${LASTS.mate} segundos.`],ic:'M8 12c-3 5 0 12 6 12s9-7 6-12zM8 12h12M15 12l6-9',c:'#7fae55'},
 coin:{n:['Coins','Monedas'],d:['Throw one: nearby guards go to look where it lands.','Tirá una: los guardias cercanos van a ver dónde cayó.'],ic:'M14 5a9 9 0 1 0 .1 0M14 9v10M11 11h5M11 17h6',c:'#e9c04b'},
 uniform:{n:['Uniform','Uniforme'],d:[`For ${LASTS.uniform} seconds soldiers ignore you unless you brush past them. Officers notice from nearby.`,`Por ${LASTS.uniform} segundos los soldados te ignoran, salvo que los roces. Los oficiales se dan cuenta de cerca.`],ic:'M9 5 4 9l3 4 2-1v12h10V12l2 1 3-4-5-4-3 2h-4zM14 8v16',c:'#5b86cc'},
 orders:{n:['Dispatch','Parte militar'],d:[`Shows the patrol routes for ${LASTS.routes} seconds.`,`Muestra los recorridos de las patrullas por ${LASTS.routes} segundos.`],ic:'M7 4h11l4 4v16H7zM10 12h9M10 16h9M10 20h5',c:'#efe6d0'},
 arrows:{own:'n',ab:'arrow',q:2,n:['Arrows','Flechas'],d:['Two arrows for Ñandú.','Dos flechas para Ñandú.'],ic:'M5 23 23 5M23 5h-7M23 5v7',c:'#d8c9a0'},
 bolas:{own:'g',ab:'bolas',q:1,n:['Bolas','Boleadoras'],d:['One more throw for Cimarrón.','Un tiro más para Cimarrón.'],ic:'M14 13 6 6M14 13l9-6M14 13v9M6 6m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M23 7m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0',c:'#e6cf94'},
 cana:{own:'s',ab:'drug',q:1,n:['Bottle of caña','Botella de caña'],d:['One more drink for Soledad to prepare.','Un trago más para que prepare Soledad.'],ic:'M11 3h6M12 3v7l-4 5v10h12V15l-4-5V3',c:'#9cc79a'},
 powder:{own:'j',ab:'keg',q:1,n:['Powder','Pólvora'],d:['One more keg for Joaquín.','Un barril más para Joaquín.'],ic:'M8 5h12c3 6 3 12 0 18H8C5 17 5 11 8 5M6 11h16M6 18h16',c:'#b27c46'},
 straw:{own:'n',ab:'smoke',q:1,n:['Damp straw','Paja húmeda'],d:['One more smoke arrow for Ñandú.','Una flecha de humo más para Ñandú.'],ic:'M7 5l5 9M21 5l-5 9M14 4v10M9 15h10M12 15 7 24M16 15l5 9M14 15v9',c:'#c9c27a'}};
/** Slots per hero, and how many equal items fit in one. */
export const SLOTS=6,STACK=5;
