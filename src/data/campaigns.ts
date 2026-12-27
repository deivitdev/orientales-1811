/** The campaigns: groups of missions, numbered as in levels.ts, that open in order. */
import type { Text } from '../core/i18n';

/** n name, s its story in one line, first and last mission. intro: how the story gets here; end: how it closes. */
export interface Campaign { n: Text; s: Text; from: number; to: number; intro?: Text[]; end?: Text[] }

export const CAMPAIGNS: Campaign[] = [
  { n: ['1811: The first uprising', '1811: La patria vieja'], s: ['The countryside rises with Artigas, and five strangers become companions.', 'La campaña se levanta con Artigas, y cinco desconocidos se vuelven compañeros.'], from: 0, to: 2 },
  {
    n: ['1825: The Liberating Crusade', '1825: La Cruzada Libertadora'], s: ['Fourteen years later, under the Empire of Brazil, the companions find each other again.', 'Catorce años después, bajo el Imperio del Brasil, los compañeros se vuelven a encontrar.'], from: 3, to: 5,
    intro: [
      ['Fourteen years have gone by. Artigas lives in exile in Paraguay. The Banda Oriental is now called Cisplatina, and belongs to the Empire of Brazil.', 'Pasaron catorce años. Artigas vive exiliado en Paraguay. La Banda Oriental ahora se llama Cisplatina y es parte del Imperio del Brasil.'],
      ['The companions went their separate ways. Then word comes from across the river: Lavalleja is coming back with a handful of men. It will take what each of them knows, first two by two, and in the end all together.', 'Cada uno de los compañeros siguió su rumbo. Hasta que llega un aviso del otro lado del río: Lavalleja vuelve con un puñado de hombres. Va a hacer falta lo que sabe cada uno, primero de a dos y al final todos juntos.'],
    ],
    end: [
      ['Dawn of 31 December 1825. The five sit against the wall of Santa Teresa, under a flag of blue, white and red.', 'Amanece el 31 de diciembre de 1825. Los cinco se sientan contra la muralla de Santa Teresa, bajo una bandera azul, blanca y roja.'],
      ['Ñandú listens to the marsh, where the real birds have begun to sing. Soledad shares out the last of her herbs, for friends and prisoners alike. Joaquín thinks of the children who will be born free. Zorzal plays softly, and for once nobody has to be led away by it. Cimarrón says a name aloud, the name of a man who is far away, in Paraguay.', 'Ñandú escucha el bañado, donde ya cantan las aves de verdad. Soledad reparte los últimos yuyos, a los suyos y a los prisioneros. Joaquín piensa en los hijos que van a nacer libres. Zorzal toca bajito, y por una vez no hay que distraer a nadie. Cimarrón dice un nombre en voz alta, el de un hombre que está lejos, en Paraguay.'],
      ['The war is not over yet. But this time nobody goes their separate way.', 'La guerra todavía no terminó. Pero esta vez nadie se va por su lado.'],
    ],
  },
];
export const campaignOf = (mission: number): Campaign => CAMPAIGNS.find(c => mission >= c.from && mission <= c.to)!;
/** The first mission of each campaign is always open, and the others once the one before is done. */
export const isOpen = (mission: number, progress: Record<number, unknown>): boolean => campaignOf(mission).from === mission || !!progress[mission - 1];
