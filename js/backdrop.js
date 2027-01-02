import { hash, noise, shade, wave } from './noise.js';
import { Painter } from './painter.js';
import { FAR_STEEL, HILLS, SAND, SKY, SOIL, STAR, STONE } from './palette.js';

/** Other wells on the horizon: where they stand, as a share of the width, and how tall they are */
const FAR_WELLS = [
  [0.04, 15],
  [0.36, 18],
  [0.42, 12],
  [0.95, 16],
];

/** Everything that stands still, drawn once per layout */
export function paintBackdrop(site) {
  const paint = new Painter(site.width, site.height);
  const horizon = site.hill ? site.pump.base + 8 : site.ground;
  const reach = 62 * site.pump.scale; // half the width that the pumpjack needs

  paintLandscape(paint, site, horizon, reach);
  paintFarWells(paint, site, horizon, reach);
  paintStones(paint, site);
  return paint.toCanvas();
}

function paintLandscape(paint, { ground, hill, pump }, horizon, reach) {
  /** The near hills. The pumpjack stands on a flat top, from which the ground falls away on both sides. */
  const nearHills = (x) => {
    if (!hill) return ground - 1 - Math.round(noise(x * 0.045, 5) * 6);
    const beside = Math.max(0, Math.abs(x - pump.x) - reach);
    return pump.base + Math.round(Math.min(26, beside ** 2 * 0.02) + (beside ? noise(x * 0.06, 5) * 3 : 0));
  };

  paint.columns((x) => {
    const near = nearHills(x);
    const far = horizon - 9 - Math.round(noise(x * 0.02, 13) * 12);
    const soil = ground + 12 + wave(x, 20, 9);

    return (y) => {
      if (y < ground) {
        if (y >= near) return hill && y < near + 1 ? HILLS.edge : HILLS.near;
        if (y >= far) return HILLS.far;
        const down = y / horizon;
        if (down < 0.55 && hash(x, y + 77) > 0.9988) return STAR;
        const fromSunset = Math.hypot((x - pump.x) * 0.7, y - horizon);
        return shade(SKY, down ** 2.3 * 0.74 + Math.max(0, 1 - fromSunset / 95) * 0.3, x, y);
      }
      if (y < soil) return y < ground + 2 ? STONE.dark : shade(SOIL, noise(x * 0.09, y * 0.22), x, y);
      return shade(SAND, noise(x * 0.012, (y + wave(x, 30, 16)) * 0.16) * 0.8 + 0.1, x, y);
    };
  });
}

function paintFarWells(paint, { width, pump }, horizon, reach) {
  const y = horizon - 10;
  for (const [share, tall] of FAR_WELLS) {
    const x = Math.round(width * share);
    if (Math.abs(x - pump.x) < reach + 6 || (width < 200 && share > 0.4)) continue;

    paint.line(x - 4, y, x - 1, y - tall, FAR_STEEL);
    paint.line(x + 4, y, x + 1, y - tall, FAR_STEEL);
    for (let up = 3; up < tall; up += 4) {
      const half = 3 - (up / tall) * 2;
      paint.line(x - half, y - up, x + half, y - up, FAR_STEEL);
    }
    paint.box(x - 1, y - tall - 1, 3, 2, FAR_STEEL);
  }
}

function paintStones(paint, { width, ground }) {
  for (let i = 0; i < width / 18; i++) {
    const x = Math.floor(hash(i, 1) * width);
    const y = ground + 5 + Math.floor(hash(i, 2) * 5);
    const radius = 1 + Math.floor(hash(i, 3) * 3);
    for (let down = -radius; down <= radius; down++) {
      for (let right = -radius - 1; right <= radius + 1; right++) {
        const inside = (right / (radius + 1)) ** 2 + (down / radius) ** 2 <= 1;
        if (inside) paint.set(x + right, y + down, down < 0 && right < radius ? STONE.light : STONE.dark);
      }
    }
  }
}
