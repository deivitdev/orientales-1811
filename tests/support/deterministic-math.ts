/**
 * Replaces the Math functions whose last bit may differ between CPUs or V8 versions with
 * versions built only from IEEE-exact operations (+ - * / sqrt), so that golden hashes of a
 * chaotic simulation hold on every machine. Test-only: the game itself uses the native ones.
 */
export function installDeterministicMath(M: Math): void {
  const PI = Math.PI, H = PI / 2;
  const sinCore = (x: number) => { const q = x * x; let t = x, s = x; for (let k = 1; k < 11; k++) { t *= -q / (2 * k * (2 * k + 1)); s += t } return s };
  const cosCore = (x: number) => { const q = x * x; let t = 1, s = 1; for (let k = 1; k < 11; k++) { t *= -q / ((2 * k - 1) * 2 * k); s += t } return s };
  const quadrant = (x: number): [number, number] => { const n = Math.round(x / H); return [((n % 4) + 4) % 4, x - n * H] };
  const sin = (x: number) => { const [n, r] = quadrant(x); return n === 0 ? sinCore(r) : n === 1 ? cosCore(r) : n === 2 ? -sinCore(r) : -cosCore(r) };
  const cos = (x: number) => { const [n, r] = quadrant(x); return n === 0 ? cosCore(r) : n === 1 ? -sinCore(r) : n === 2 ? -cosCore(r) : sinCore(r) };
  const atan = (x: number): number => {
    if (x < 0) return -atan(-x);
    if (x > 1) return H - atan(1 / x);
    // two half-angle reductions leave |x| < 0.2, where the series converges fast
    let y = x, f = 1; for (let k = 0; k < 2; k++) { y = y / (1 + Math.sqrt(1 + y * y)); f *= 2 }
    const q = y * y; let p = y, s = y; for (let k = 1; k < 14; k++) { p *= -q; s += p / (2 * k + 1) } return s * f;
  };
  const atan2 = (y: number, x: number) => x > 0 ? atan(y / x) : x < 0 ? (y < 0 ? atan(y / x) - PI : atan(y / x) + PI) : y > 0 ? H : y < 0 ? -H : 0;
  Object.assign(M, { sin, cos, atan2, hypot: (...v: number[]) => { let s = 0; for (const x of v) s += x * x; return Math.sqrt(s) } });
}

/** mulberry32: a tiny seeded generator, used in place of Math.random. */
export function seeded(seed: number): () => number {
  let s = seed | 0;
  return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
}
