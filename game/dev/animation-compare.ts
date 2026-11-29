import './dev-shell.css';
import './animation-compare.css';
import { installWorldRendering } from '../play/assets/world-rendering';
import { animationFigures, loadAnimationArt } from './animation-library';
import { createAnimationCard } from './animation-card';
import { createAnimationScenes } from './animation-scenes';

if (!import.meta.env.DEV) throw new Error('Animationsvorschau ist nur im Dev-Betrieb verfügbar.');
const host = document.querySelector('#comparisons');
const saraHost = document.querySelector('#sara-comparisons');
const pause = document.querySelector<HTMLButtonElement>('#pause');
const step = document.querySelector<HTMLButtonElement>('#step');
const endingHost = document.querySelector('#ending-comparisons');

if (!host || !saraHost || !pause || !step || !endingHost)
  throw new Error('Animationsvorschau unvollständig');
installWorldRendering();
const art = await loadAnimationArt();
const [pixel, sara] = animationFigures();
const comparisons = [
  createAnimationCard(host, pixel, art),
  createAnimationCard(saraHost, sara, art),
  createAnimationScenes(endingHost, sara, art),
];
const abort = new AbortController();
let paused = false;
let lastTime = performance.now();
let frame = 0;

pause.addEventListener(
  'click',
  () => {
    paused = !paused;
    pause.textContent = paused ? 'Alle weiterlaufen' : 'Alle anhalten';
    step.disabled = !paused;
    comparisons.forEach((comparison) => comparison.setGlobalPaused(paused));
  },
  { signal: abort.signal },
);
step.addEventListener('click', () => comparisons.forEach((comparison) => comparison.step()), {
  signal: abort.signal,
});

function tick(time: number) {
  const delta = time - lastTime;

  lastTime = time;

  if (!document.hidden) comparisons.forEach((comparison) => comparison.draw(delta));
  frame = requestAnimationFrame(tick);
}

import.meta.hot?.dispose(() => {
  cancelAnimationFrame(frame);
  abort.abort();
  comparisons.forEach((comparison) => comparison.destroy());
});
document.documentElement.dataset.ready = 'true';
frame = requestAnimationFrame(tick);
