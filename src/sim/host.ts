/** What the simulation needs from whoever runs it. By default it does nothing, so tests need no page. */
import type { Text } from '../core/i18n';

export interface Host {
  /** Shows a message to the player; `bad` marks danger. */
  message(text: Text, bad?: boolean): void;
  /** The map was rebuilt: drawn layers are stale. */
  mapChanged(): void;
  /** Only the ground looks different. */
  groundChanged(): void;
  /** A mission starts from the beginning. */
  missionReset(): void;
  /** A unit jumped to another place: do not animate the way there. */
  forget(id: string): void;
}

export const host: Host = { message() {}, mapChanged() {}, groundChanged() {}, missionReset() {}, forget() {} };
export function connectHost(h: Partial<Host>): void { Object.assign(host, h) }
export const say = (text: Text, bad?: boolean | Flag): void => host.message(text, !!bad);
type Flag = 0 | 1;
