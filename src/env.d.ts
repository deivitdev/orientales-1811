/** Globals that a host page or the debug mode may add. */
interface Window {
  T?: any;
  claude?: { hot?: { snapshot?(take: () => unknown): void; ready?(start: (data: any) => void): void; data?: any } };
  webkitAudioContext?: typeof AudioContext;
}
