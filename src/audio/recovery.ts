/**
 * When to replace the audio context instead of resuming it.
 *
 * iOS interrupts the audio of a page that goes to the background (and on calls or Siri). Afterwards resume() may
 * never work, or the context may claim to run while nothing sounds. A new context, made inside a tap, does sound.
 */
export interface Device { userAgent: string; platform?: string; maxTouchPoints?: number }

/** iPhone, iPod and iPad. An iPad says it is a Mac, but a Mac has no touch screen. */
export const isIOS = (d: Device) =>
  /iP(hone|ad|od)/.test(d.userAgent) || (d.platform === 'MacIntel' && (d.maxTouchPoints ?? 0) > 1);

/** During a call a new context is interrupted too: give each one some time before trying another. */
export const PATIENCE = 3000;

/** `age` is how long ago the context was made, in milliseconds. */
export const needsNewContext = (state: string, ios: boolean, wasHidden: boolean, age: number) =>
  state === 'closed' || (ios && wasHidden) || (state === 'interrupted' && age > PATIENCE);
