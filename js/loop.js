const LONGEST_STEP = 0.05;

/** Calls step(seconds) once per frame for as long as it returns true. wake() starts it again. */
export function createLoop(step) {
  let frame = 0;
  let last = 0;

  function run(now) {
    const seconds = Math.min(LONGEST_STEP, Math.max(0, now - last) / 1000);
    last = now;
    frame = step(seconds) ? requestAnimationFrame(run) : 0;
  }

  return {
    wake() {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(run);
    },
  };
}
