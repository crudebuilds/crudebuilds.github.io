/**
 * Measures the page and finds a place for the pumpjack: beside the signs if there is room, otherwise on a hill
 * behind them. All numbers are cells, the big pixels of the scene, unless they say otherwise.
 */
export function survey(page) {
  const header = page.querySelector('header');
  const signs = page.querySelector('.signs');
  const main = signs.parentElement;
  const footer = page.querySelector('footer');
  const cell = Number.parseFloat(getComputedStyle(page.querySelector('.scene')).getPropertyValue('--cell'));

  const boards = [...signs.children];
  const width = Math.ceil(page.clientWidth / cell);
  const signsEnd = Math.max(...boards.map((sign) => sign.offsetLeft + sign.offsetWidth)) / cell;
  const room = width - signsEnd;

  const hill = room < 76;
  page.classList.toggle('hill', hill); // moves the signs, so everything below is measured after it

  const height = Math.ceil(page.offsetHeight / cell);
  const ground = Math.round(footer.offsetTop / cell);
  const textEnd = (header.offsetTop + header.offsetHeight) / cell;

  let base = ground;
  let scale = Math.min(1.25, room / 112, (ground - textEnd * 0.7) / 80);
  let x = signsEnd + room / 2 + 4 * scale;
  if (hill) {
    const signsTop = (main.offsetTop + Math.min(...boards.map((sign) => sign.offsetTop))) / cell;
    base = Math.round(signsTop) - 4;
    scale = Math.max(0.4, Math.min(0.8, (base - textEnd - 4) / 76, (width - 12) / 100));
    x = width - 46 * scale - 6;
  }

  return {
    cell, // in px
    width,
    height,
    hill,
    ground, // where the soil begins
    pump: { x: Math.round(x), base, scale }, // centre and foot of the pumpjack
  };
}
