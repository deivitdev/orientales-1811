/** The armies that hold each place. */
import type { Text } from '../core/i18n';

export type SideId = 'royal' | 'portugal' | 'brazil';
/** look: first letter of the figures in render/figures; s, o: names of soldiers and officers; flag: its name. */
export interface Side { look: string; s: Text; o: Text; flag: Text }

export const SIDES: Record<SideId, Side> = {
  royal: { look: 'e', s: ['Royalist soldier', 'Soldado realista'], o: ['Royalist officer', 'Oficial realista'], flag: ['Royalist flag', 'Bandera realista'] },
  portugal: { look: 'p', s: ['Portuguese soldier', 'Soldado portugués'], o: ['Portuguese officer', 'Oficial portugués'], flag: ['Portuguese flag', 'Bandera portuguesa'] },
  brazil: { look: 'b', s: ['Imperial soldier', 'Soldado imperial'], o: ['Imperial officer', 'Oficial imperial'], flag: ['Flag of the Empire of Brazil', 'Bandera del Imperio del Brasil'] },
};
