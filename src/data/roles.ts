/**
 * Guards a mission needs, told apart from the rest by what they do. They have no name: they are not historical people.
 * n name; alive: why he must not be killed; stay: why he must not be taken away; lure: why he cannot be tied up at his post;
 * dazed: he wakes up from drugged caña confused, and looks around instead of giving the alarm.
 */
import type { Text } from '../core/i18n';

export type RoleId = 'sergeant' | 'corporal' | 'gate' | 'door';
export interface Role { n: Text; alive: Text; stay?: Text; lure?: Text; dazed?: 1 }

export const ROLES: Record<RoleId, Role> = {
  sergeant: {
    n: ['The sergeant', 'El sargento'],
    alive: ['Only he knows where the horses are: we need him alive', 'Solo él sabe dónde están los caballos: lo necesitamos vivo'],
    lure: ['Beside his men he would shout. Ñandú has to draw him away with the bird call', 'Al lado de su gente gritaría. Ñandú tiene que alejarlo con el canto de ave'],
  },
  corporal: { dazed: 1, n: ['The corporal with the key', 'El cabo de la llave'], alive: ['A shot here would wake the whole guard. Soledad has a quieter way', 'Un tiro acá despierta a toda la guardia. Soledad tiene un modo más callado'] },
  gate: {
    n: ['The gate sentry', 'El centinela de los portones'],
    alive: ['If he falls, the guard shuts everything. He has to be seen at his post', 'Si él cae, la guardia cierra todo. Tienen que verlo en su puesto'],
    stay: ['If he is missing, the guard shuts everything. He has to be seen at his post', 'Si él falta, la guardia cierra todo. Tienen que verlo en su puesto'],
  },
  door: {
    n: ['The relief door sentry', 'El centinela de la puerta de socorro'],
    alive: ['The men on the wall can see him: he has to stay on his feet', 'Los de la muralla lo ven: tiene que seguir en pie'],
    stay: ['The men on the wall can see him: he has to stay at his post', 'Los de la muralla lo ven: tiene que seguir en su puesto'],
  },
};
