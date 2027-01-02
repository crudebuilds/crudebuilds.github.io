/** #rrggbb as one little-endian pixel of an ImageData */
function pack(colour) {
  const n = Number.parseInt(colour.slice(1), 16);
  return ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
}

/** Draws cell by cell in hard pixels, which the 2D context of a canvas cannot do. */
export class Painter {
  #image;
  #pixels;
  #packed = new Map();

  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.#image = new ImageData(width, height);
    this.#pixels = new Uint32Array(this.#image.data.buffer);
  }

  #pack(colour) {
    let pixel = this.#packed.get(colour);
    if (pixel === undefined) {
      pixel = pack(colour);
      this.#packed.set(colour, pixel);
    }
    return pixel;
  }

  set(x, y, colour) {
    const column = Math.round(x);
    const row = Math.round(y);
    if (column < 0 || row < 0 || column >= this.width || row >= this.height) return;
    this.#pixels[row * this.width + column] = this.#pack(colour);
  }

  box(x, y, width, height, colour) {
    for (let j = 0; j < height; j++) {
      for (let i = 0; i < width; i++) this.set(x + i, y + j, colour);
    }
  }

  line(x0, y0, x1, y1, colour) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
      this.set(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, colour);
    }
  }

  /** Draws the # of a picture made of text, one string per row. */
  stamp(rows, x, y, colour) {
    for (const [j, row] of rows.entries()) {
      for (const [i, mark] of [...row].entries()) {
        if (mark === '#') this.set(x + i, y + j, colour);
      }
    }
  }

  /** Fills everything: column(x) returns a function that returns the colour for y, or nothing to leave it clear. */
  columns(column) {
    for (let x = 0; x < this.width; x++) {
      const colourAt = column(x);
      for (let y = 0; y < this.height; y++) {
        const colour = colourAt(y);
        if (colour) this.#pixels[y * this.width + x] = this.#pack(colour);
      }
    }
  }

  toCanvas() {
    const canvas = document.createElement('canvas');
    canvas.width = this.width;
    canvas.height = this.height;
    canvas.getContext('2d').putImageData(this.#image, 0, 0);
    return canvas;
  }
}
