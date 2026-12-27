/**
 * Decides when a new version of the app may take over. The rule: never while a mission is on
 * screen. A waiting version is activated from the idle title screen, or by the browser on the
 * next launch; the page only reloads when that cannot interrupt anything.
 *
 * Each new version causes at most one reload, so a release that fails at startup cannot loop.
 */
export interface UpdateHooks {
  /** True unless a mission or a dialog is on screen. It has to hold as well when the game failed to start. */
  idle(): boolean;
  online(): boolean;
  /** Tells the waiting service worker to take over. */
  activate(): void;
  reload(): void;
}
export interface UpdatePolicy {
  /** A new version is installed and waiting. */
  waiting(): void;
  /** A new version has taken over this page. */
  takenOver(): void;
  /** Called often: does whatever was pending once it is safe. */
  check(): void;
}

export function createUpdatePolicy(h: UpdateHooks): UpdatePolicy {
  let pending: 'nothing' | 'activate' | 'activating' | 'reload' = 'nothing';
  const check = () => {
    if (pending === 'nothing' || pending === 'activating' || !h.idle()) return;
    if (pending === 'activate') { pending = 'activating'; h.activate() }
    // the version that took over may be the one that retires offline play: do not land on an error page
    else if (h.online()) { pending = 'nothing'; h.reload() }
  };
  return {
    waiting() { if (pending !== 'reload') pending = 'activate'; check() },
    // it may arrive late, after a mission has started, or because of another tab
    takenOver() { pending = 'reload'; check() },
    check,
  };
}
