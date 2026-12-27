/** The three difficulty levels. */
import type { Text } from '../core/i18n';

/** n name, d description, r extra tiles of sight, met how fast guards recognise you, smell reach of the dogs, print seconds a footprint lasts, hp health, esc extra escorts, gap pace of the searches. */
export interface Difficulty { n: Text; d: Text; r: number; met: number; smell: number; print: number; hp: number; esc: number; gap: number }

export const DIF: Difficulty[]=[{n:['Easy','Fácil'],d:['Guards see less far and take longer to recognise you. Each hero has six health.','Los guardias ven menos lejos y tardan más en reconocerte. Cada héroe tiene seis de salud.'],r:-1,met:.6,smell:2.5,print:28,hp:6,esc:-1,gap:1.8},
 {n:['Normal','Normal'],d:['The balance the missions were designed for. Four health.','El equilibrio con el que se pensaron las misiones. Cuatro de salud.'],r:0,met:1,smell:3.1,print:38,hp:4,esc:0,gap:1},
 {n:['Hard','Difícil'],d:['Guards see farther and react faster. Three health.','Los guardias ven más lejos y reaccionan más rápido. Tres de salud.'],r:.8,met:1.35,smell:3.6,print:48,hp:3,esc:0,gap:.75}];
