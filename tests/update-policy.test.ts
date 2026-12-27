import { beforeEach, expect, it, vi } from 'vitest';
import { createUpdatePolicy } from '../src/pwa/update-policy';

let idle = true, online = true;
const activate = vi.fn(), reload = vi.fn();
const policy = () => createUpdatePolicy({ idle: () => idle, online: () => online, activate, reload });
beforeEach(() => { idle = online = true; vi.clearAllMocks() });

it('activates a new version at once on the title screen, and reloads when it has taken over', () => {
  const p = policy();
  p.waiting(); expect(activate).toHaveBeenCalledOnce(); expect(reload).not.toHaveBeenCalled();
  p.takenOver(); expect(reload).toHaveBeenCalledOnce();
});
it('leaves a mission in progress alone until the player is back at the title', () => {
  const p = policy(); idle = false;
  p.waiting(); for (let i = 0; i < 100; i++) p.check();
  expect(activate).not.toHaveBeenCalled();
  idle = true; p.check(); p.check();
  expect(activate).toHaveBeenCalledOnce();
});
it('does not reload a mission started while the new version was taking over, or updated by another tab', () => {
  const p = policy();
  p.waiting(); idle = false; p.takenOver(); p.check();
  expect(reload).not.toHaveBeenCalled();
  idle = true; p.check(); p.check();
  expect(reload).toHaveBeenCalledOnce();
});
it('does nothing without an update', () => { policy().check(); expect(activate).not.toHaveBeenCalled(); expect(reload).not.toHaveBeenCalled() });
it('waits for a connection before reloading, because the new version may have retired the offline copy', () => {
  const p = policy(); online = false;
  p.takenOver(); p.check();
  expect(reload).not.toHaveBeenCalled();
  online = true; p.check();
  expect(reload).toHaveBeenCalledOnce();
});
