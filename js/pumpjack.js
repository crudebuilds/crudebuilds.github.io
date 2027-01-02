import { CRUDE, PETROL, RED, RIM, ROD, STEEL, STONE } from './palette.js';

const FULL_SPEED = 2.6; // radians a second
const STROKES = 3; // when the page opens

// Measures in cells at scale 1
const BEAM = { head: 46, tail: 32, half: 2.4, height: 50 };
const CRANK = { height: 17, pin: 7, weight: 11 };
const SWING = 0.21; // how far the beam tips, in radians

/** It makes a few strokes when the page opens, and runs while somebody points at a sign. */
export class Pumpjack {
  #context;
  #site;
  #angle = 0.6; // of the crank
  #speed = 0;
  #strokes = STROKES;

  running = false;

  constructor(context) {
    this.#context = context;
  }

  settle(site) {
    this.#site = site;
  }

  /** Returns whether it is still moving. */
  step(seconds) {
    const wanted = this.running || this.#strokes > 0 ? FULL_SPEED : 0;
    this.#speed += (wanted - this.#speed) * Math.min(1, seconds * 2.5);
    this.#angle += this.#speed * seconds;
    this.#strokes -= (this.#speed * seconds) / (2 * Math.PI);
    return wanted > 0 || this.#speed > 0.03;
  }

  draw() {
    const { hill, pump } = this.#site;
    const { x, base, scale } = pump;
    const tilt = SWING * Math.sin(this.#angle);
    const pivot = { x, y: base - BEAM.height * scale };
    const wellX = Math.round(x - BEAM.head * scale);

    if (!hill) this.#drawWell(wellX);
    this.#drawBase(x, base, scale);
    this.#drawPost(pivot, base, scale);
    this.#drawCrank(pivot, tilt, base, scale);
    this.#drawBeam(pivot, tilt, scale);
    this.#drawRod(wellX, pivot, tilt, base, scale);
  }

  #box(x, y, width, height, colour) {
    this.#context.fillStyle = colour;
    this.#context.fillRect(
      Math.round(x),
      Math.round(y),
      Math.max(1, Math.round(width)),
      Math.max(1, Math.round(height)),
    );
  }

  #bar(from, to, thickness, colour) {
    const steps = Math.ceil(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y), 1));
    const half = thickness >> 1;
    for (let i = 0; i <= steps; i++) {
      const x = from.x + ((to.x - from.x) * i) / steps;
      const y = from.y + ((to.y - from.y) * i) / steps;
      this.#box(x - half, y - half, thickness, thickness, colour);
    }
  }

  #disc(centre, radius, colour, edge) {
    const reach = Math.ceil(radius);
    for (let y = -reach; y <= radius; y++) {
      for (let x = -reach; x <= radius; x++) {
        const distance = Math.hypot(x, y);
        if (distance <= radius) this.#box(centre.x + x, centre.y + y, 1, 1, distance > radius - 1.2 ? edge : colour);
      }
    }
  }

  /** Below ground, where there is no hill in front of it */
  #drawWell(x) {
    const { ground, height } = this.#site;
    this.#box(x - 2, ground, 5, height - ground, STONE.dark);
    this.#box(x - 1, ground, 3, height - ground, CRUDE);
  }

  /** Skid and motor house */
  #drawBase(x, base, scale) {
    this.#box(x - 20 * scale, base - 3 * scale, 72 * scale, 3 * scale, STEEL);
    this.#box(x - 20 * scale, base - 3 * scale, 72 * scale, 1, RIM);
    this.#box(x + 40 * scale, base - 13 * scale, 11 * scale, 10 * scale, PETROL.mid);
    this.#box(x + 40 * scale, base - 13 * scale, 11 * scale, 1, PETROL.light);
    this.#box(x + 43 * scale, base - 9 * scale, 5 * scale, 2 * scale, PETROL.dark);
  }

  /** The post that carries the beam, with its ladder */
  #drawPost(pivot, base, scale) {
    const foot = base - 3 * scale;
    const thickness = scale > 0.7 ? 3 : 2;
    this.#bar(pivot, { x: pivot.x - 13 * scale, y: foot }, thickness, STEEL);
    this.#bar(pivot, { x: pivot.x + 11 * scale, y: foot }, thickness, STEEL);
    for (let y = pivot.y + 9 * scale; y < base - 5; y += 7 * scale) {
      const spread = ((y - pivot.y) / (base - pivot.y)) * scale;
      this.#box(pivot.x - 13 * spread, y, 24 * spread, 1, STEEL);
    }
  }

  /** Gearbox stand, crank with its counterweight, and the arm up to the beam */
  #drawCrank(pivot, tilt, base, scale) {
    const thickness = scale > 0.7 ? 3 : 2;
    const tail = BEAM.tail * scale;
    const axle = { x: pivot.x + tail, y: base - CRANK.height * scale };
    const onCrank = (distance) => ({
      x: axle.x + distance * scale * Math.cos(this.#angle),
      y: axle.y + distance * scale * Math.sin(this.#angle),
    });
    const beamEnd = { x: pivot.x + tail * Math.cos(tilt), y: pivot.y + tail * Math.sin(tilt) };

    for (const side of [-7, 7]) {
      this.#bar(axle, { x: axle.x + side * scale, y: base - 3 * scale }, thickness, STEEL);
    }
    this.#bar(axle, onCrank(CRANK.weight), thickness, STEEL);
    this.#disc(onCrank(CRANK.weight), 6 * scale, RED.light, RED.dark);
    this.#bar(onCrank(CRANK.pin), beamEnd, scale > 0.7 ? 2 : 1, STEEL);
    this.#disc(axle, 3 * scale, RIM, STEEL);
  }

  /**
   * Beam and horsehead, turned cell by cell. The face of the head is an arc around the pivot, so the cable hangs
   * straight down from it in every position.
   */
  #drawBeam(pivot, tilt, scale) {
    const head = BEAM.head * scale;
    const tail = BEAM.tail * scale;
    const half = BEAM.half * scale;
    const cos = Math.cos(tilt);
    const sin = Math.sin(tilt);
    const reach = Math.ceil(head + 2);

    for (let y = -reach; y <= reach; y++) {
      for (let x = -reach; x <= tail + 3; x++) {
        // The same point on the beam when it lies level
        const along = x * cos + y * sin;
        const across = -x * sin + y * cos;
        const distance = Math.hypot(along, across);
        const angle = Math.atan2(across, -along);
        const neck = Math.abs(across) * 0.45;

        const inHead = distance <= head && angle > -0.24 && angle < 0.3 && -along > 33 * scale + neck;
        if (inHead) {
          const edge = distance > head - 1.3 || angle > 0.24 || -along < 34.5 * scale + neck;
          this.#box(pivot.x + x, pivot.y + y, 1, 1, edge ? RED.dark : RED.light);
        } else if (along > -36 * scale && along < tail + 2 && Math.abs(across) <= half) {
          this.#box(pivot.x + x, pivot.y + y, 1, 1, across < 1 - half ? RIM : STEEL);
        }
      }
    }
    this.#disc(pivot, 3.2 * scale, RIM, STEEL);
  }

  /** Cable, carrier bar, polished rod and wellhead */
  #drawRod(x, pivot, tilt, base, scale) {
    const bar = base - 21 * scale - BEAM.head * scale * tilt;
    this.#box(x, pivot.y, 1, bar - pivot.y, STEEL);
    this.#box(x - 2, bar, 5, 2, STEEL);
    this.#box(x, bar, 1, base - bar, ROD);

    this.#box(x - 2, base - 7 * scale, 5, 7 * scale, RED.dark);
    this.#box(x - 4 * scale, base - 4 * scale, 8 * scale + 1, 2 * scale, STEEL);
    this.#box(x - 1, base - 7 * scale - 1, 3, 2, STEEL);
  }
}
