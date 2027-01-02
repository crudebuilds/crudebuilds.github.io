import { paintBackdrop } from './backdrop.js';
import { createLoop } from './loop.js';
import { Pumpjack } from './pumpjack.js';
import { survey } from './survey.js';

const page = document.querySelector('.field');
const canvas = page.querySelector('.scene');
const signs = page.querySelector('.signs');
const context = canvas.getContext('2d');
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');

const pumpjack = new Pumpjack(context);
const loop = createLoop((seconds) => {
  const moving = pumpjack.step(seconds);
  render();
  return moving && !lessMotion.matches;
});
let backdrop;
let size;

const measure = () => `${page.clientWidth} × ${page.offsetHeight}`;

function layout() {
  const site = survey(page);
  const { width, height, cell } = site;
  Object.assign(canvas, { width, height });
  Object.assign(canvas.style, { width: `${width * cell}px`, height: `${height * cell}px` });
  backdrop = paintBackdrop(site);
  pumpjack.settle(site);
  page.classList.add('drawn');
  size = measure();
  render();
  wake();
}

function render() {
  context.drawImage(backdrop, 0, 0);
  pumpjack.draw();
}

function wake() {
  if (!lessMotion.matches) loop.wake();
}

for (const type of ['pointerover', 'focusin']) {
  signs.addEventListener(type, ({ target }) => {
    if (!target.closest('.sign')) return;
    pumpjack.running = true;
    wake();
  });
}
for (const type of ['pointerout', 'focusout']) {
  signs.addEventListener(type, () => {
    pumpjack.running = false;
  });
}

layout();
// layout() itself may change the height, by putting the pumpjack on its hill. That needs no second one.
new ResizeObserver(() => size !== measure() && layout()).observe(page);
