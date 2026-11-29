import type Phaser from 'phaser';
import { WORLD_ART } from './world-art-data';
import { smoothContourFrame } from './contour-pixels';

interface ContourTexture {
  readonly source: Phaser.Textures.TextureSource;
  readonly original?: HTMLImageElement;
  readonly softened: HTMLCanvasElement;
}
const cache = new WeakMap<Phaser.Textures.Texture, ContourTexture | null>();

function isWorldArt(key: string) {
  return (
    key in WORLD_ART ||
    key.startsWith('overhaul-pixel-') ||
    key === 'overhaul-sara' ||
    key === 'sara-reactions-v2' ||
    key === 'sara-switch-v1' ||
    key.startsWith('sara-ending-')
  );
}

/** Runtime Canvas replaces the decoded image; binary source/export masters stay reproducible. */
// eslint-disable-next-line max-lines-per-function, complexity -- Einmalige Texturableitung, Zellgrenzen und unveränderte Quellauflösung bilden einen gemeinsamen Vertrag.
function derive(texture: Phaser.Textures.Texture): ContourTexture | null {
  const source = texture.source[0];
  const original = source.image;

  if (!(original instanceof HTMLImageElement)) return null;
  const softened = document.createElement('canvas');

  softened.width = original.naturalWidth;
  softened.height = original.naturalHeight;
  const ctx = softened.getContext('2d', { willReadFrequently: true });

  if (!ctx) return null;
  ctx.drawImage(original, 0, 0);
  const pixels = ctx.getImageData(0, 0, softened.width, softened.height);
  const input = new Uint8ClampedArray(pixels.data);

  if (!input.some((alpha, index) => index % 4 === 3 && alpha !== 255)) return null;
  const names = texture.getFrameNames();
  const frames = names.length ? names.map((name) => texture.get(name)) : [texture.get()];
  let changed = false;

  for (const frame of frames) changed = smoothContourFrame(pixels, input, frame) || changed;

  if (!changed) return null;
  ctx.putImageData(pixels, 0, 0);

  return { source, softened, ...(import.meta.env.DEV ? { original } : {}) };
}

/** Shared across restarts; no filtering work occurs during animation frames. */
// eslint-disable-next-line max-lines-per-function -- Alle Figuren-/Objekttexturen werden einmal abgeleitet; nur DEV hält Originalbilder für den Vergleich fest.
export function installContourSmoothing(scene: Phaser.Scene) {
  const textures = scene.textures
    .getTextureKeys()
    .filter(isWorldArt)
    .map((key) => scene.textures.get(key));

  for (const texture of textures) {
    if (!cache.has(texture)) cache.set(texture, derive(texture));
    const entry = cache.get(texture);

    if (entry) {
      entry.source.image = entry.softened;
      entry.source.isCanvas = true;
    }
  }

  return (enabled: boolean) => {
    for (const texture of textures) {
      const entry = cache.get(texture);

      if (!entry?.original) continue;
      entry.source.image = enabled ? entry.softened : entry.original;
      entry.source.isCanvas = enabled;
    }
  };
}

/** Detached artwork references for the DEV comparison; no game-state access. */
export function contourTexture(texture: Phaser.Textures.Texture) {
  return cache.get(texture);
}
