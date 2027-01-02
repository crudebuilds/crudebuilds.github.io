/** Chance that is the same on every visit: nothing here uses Math.random(). */

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);

/** Threshold between 0 and 1 of an ordered 4 × 4 dither */
export const dither = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

/** A number between 0 and 1 for two whole numbers */
export function hash(x, y) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32;
}

const smooth = (t) => t * t * (3 - 2 * t);

/** Value noise: hash() with soft transitions, between 0 and 1 */
export function noise(x, y) {
  const left = Math.floor(x);
  const top = Math.floor(y);
  const u = smooth(x - left);
  const v = smooth(y - top);
  const a = hash(left, top);
  const b = hash(left + 1, top);
  const c = hash(left, top + 1);
  const d = hash(left + 1, top + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** How far a border between two layers of rock lies above or below its mean, in whole cells */
export const wave = (x, seed, height) =>
  Math.round((noise(x * 0.035, seed) - 0.5) * height + (noise(x * 0.13, seed + 9) - 0.5) * height * 0.35);

/** The colour for a value between 0 and 1, dithered between the steps of the ramp */
export function shade(ramp, value, x, y) {
  const step = Math.floor(value * (ramp.length - 1) + dither(x, y));
  return ramp[Math.max(0, Math.min(ramp.length - 1, step))];
}
