import type Phaser from 'phaser';
import { installContourSmoothing, contourTexture } from '../play/assets/contour-smoothing';

export const installSoftEdges = installContourSmoothing;

/** Native Canvas comparison from the exact frame textures, without changing any master asset. */
// eslint-disable-next-line max-lines-per-function -- Zwei identische Ausschnitte zeigen Original und Eckenpilot mit unveränderter Palette nebeneinander.
export function saraLegComparison(scene: Phaser.Scene) {
  const texture = scene.textures.get('overhaul-sara');
  const entry = contourTexture(texture);
  const comparison = document.createElement('div');

  comparison.className = 'sara-edge-comparison';

  if (!entry?.original) return comparison;
  const frame = texture.get(0);

  for (const [label, source] of [
    ['Original', entry.original],
    ['Kontur geglättet', entry.softened],
  ] as const) {
    const figure = document.createElement('figure');
    const caption = document.createElement('figcaption');
    const canvas = legCrop(source, frame);

    caption.textContent = label;
    canvas.setAttribute('aria-label', `Saras Beine · ${label} · vergrößert`);
    figure.append(caption, canvas);
    comparison.append(figure);
  }

  return comparison;
}

// eslint-disable-next-line max-lines-per-function -- Der unveränderte Beinbereich aus Frame0 wird mit ganzzahligem Nearest-Neighbor-Zoom dargestellt.
function legCrop(source: CanvasImageSource, frame: Phaser.Textures.Frame) {
  const canvas = document.createElement('canvas');
  const y = Math.round(frame.cutHeight * 0.55);
  const height = Math.round(frame.cutHeight * 0.9375) - y;

  canvas.width = 288;
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      source,
      frame.cutX + frame.cutWidth / 2 - 72,
      frame.cutY + y,
      144,
      height,
      0,
      0,
      canvas.width,
      canvas.height,
    );
  }

  return canvas;
}
