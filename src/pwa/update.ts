/** Registers the service worker, which makes the game installable and playable offline, and follows its updates. */
import { createUpdatePolicy } from './update-policy';

export interface UpdateOptions {
  container: ServiceWorkerContainer;
  url: string;
  scope: string;
  idle(): boolean;
  online(): boolean;
  reload(): void;
  /** Milliseconds. */
  now(): number;
}

/** Least time between two looks for a new version. */
export const LOOK_EVERY = 5 * 60_000;

/** The caller has to call `check` about once a second, and `visible` when the page is shown again. */
export function followUpdates({ container, url, scope, now, idle, ...page }: UpdateOptions) {
  // without a controller this is the first visit: there is no older version to replace
  let controlled = !!container.controller, registration: ServiceWorkerRegistration | null = null;
  let looked = now(), wasIdle = true; // loading the page already looks for a new version
  const policy = createUpdatePolicy({ idle, ...page, activate: () => registration?.waiting?.postMessage({ type: 'SKIP_WAITING' }) });
  container.addEventListener('controllerchange', () => { if (controlled) policy.takenOver(); controlled = true });

  const seen = new WeakSet<ServiceWorker>();
  function follow(worker: ServiceWorker | null) {
    if (!worker || seen.has(worker)) return;
    seen.add(worker);
    const installed = () => { if (worker.state === 'installed' && container.controller) policy.waiting() };
    worker.addEventListener('statechange', installed);
    installed();
  }
  function look() {
    if (!registration || now() - looked < LOOK_EVERY) return;
    looked = now();
    // offline or the server is down: nothing to report, the next look may work
    registration.update().catch(() => {});
  }

  return {
    async register() {
      const r = registration = await container.register(url, { scope });
      r.addEventListener('updatefound', () => follow(r.installing));
      // both may have started before this page could listen
      follow(r.installing); follow(r.waiting);
    },
    check() {
      const is = idle();
      if (is && !wasIdle) look(); // back at the title
      wasIdle = is;
      policy.check();
    },
    visible: look,
  };
}
