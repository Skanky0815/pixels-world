export interface ContourPixels {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray;
}
export interface ContourFrame {
  readonly cutX: number;
  readonly cutY: number;
  readonly cutWidth: number;
  readonly cutHeight: number;
}

/** One display-pixel coverage band softens both sides of the outline; material pixels remain sharp. */
// eslint-disable-next-line max-lines-per-function -- Die freigegebene 5×5-Konturabdeckung bleibt pro Atlaszelle; Innenfarben und Framegeometrie bleiben unverändert.
export function smoothContourFrame(
  pixels: ContourPixels,
  original: Uint8ClampedArray,
  frame: ContourFrame,
) {
  let changed = false;
  const top = frame.cutY;
  const rows = horizontalCoverage(original, pixels.width, frame);

  for (let y = top; y < frame.cutY + frame.cutHeight; y++) {
    for (let x = frame.cutX; x < frame.cutX + frame.cutWidth; x++) {
      const index = (y * pixels.width + x) * 4;
      const coverage = verticalCoverage(rows, x - frame.cutX, y - top, frame);
      const alpha = Math.min(255, Math.round(coverage / 64) * 64);

      if (alpha === original[index + 3]) continue;

      if (original[index + 3] === 0 && alpha > 0)
        copyCoverageColor(pixels.data, index, contourCoverage(original, pixels.width, x, y, frame));

      pixels.data[index + 3] = alpha;
      changed = true;
    }
  }

  return changed;
}

// eslint-disable-next-line max-lines-per-function -- Binomialgewichte liefern echte Flächenabdeckung samt vormultiplizierter Randfarbe; Zellränder werden repliziert statt benachbarte Frames zu lesen.
function contourCoverage(
  original: Uint8ClampedArray,
  width: number,
  x: number,
  y: number,
  frame: ContourFrame,
) {
  const result = [0, 0, 0, 0];
  const weights = [1, 4, 6, 4, 1];

  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const sx = Math.max(frame.cutX, Math.min(frame.cutX + frame.cutWidth - 1, x + dx)),
        sy = Math.max(frame.cutY, Math.min(frame.cutY + frame.cutHeight - 1, y + dy));

      const index = (sy * width + sx) * 4;
      const weight = (weights[dx + 2] * weights[dy + 2] * original[index + 3]) / 256;

      for (let channel = 0; channel < 3; channel++)
        result[channel] += original[index + channel] * weight;
      result[3] += weight;
    }
  }

  return result;
}

function copyCoverageColor(data: Uint8ClampedArray, index: number, sample: number[]) {
  for (let channel = 0; channel < 3; channel++)
    data[index + channel] = Math.round(sample[channel] / sample[3]);
}

const WEIGHTS = [1, 4, 6, 4, 1];

// eslint-disable-next-line max-lines-per-function -- Die erste separierbare Faltung hält exakte ganzzahlige Alpha-Summen je Atlaszelle; keine RGB-Arbeit im Bildinneren.
function horizontalCoverage(original: Uint8ClampedArray, width: number, frame: ContourFrame) {
  const rows = new Uint16Array(frame.cutWidth * frame.cutHeight);

  for (let y = 0; y < frame.cutHeight; y++) {
    for (let x = 0; x < frame.cutWidth; x++) {
      let sum = 0;

      for (let dx = -2; dx <= 2; dx++) {
        const sx = frame.cutX + Math.max(0, Math.min(frame.cutWidth - 1, x + dx));

        sum += original[((frame.cutY + y) * width + sx) * 4 + 3] * WEIGHTS[dx + 2];
      }

      rows[y * frame.cutWidth + x] = sum;
    }
  }

  return rows;
}

function verticalCoverage(rows: Uint16Array, x: number, y: number, frame: ContourFrame) {
  let sum = 0;

  for (let dy = -2; dy <= 2; dy++) {
    const sy = Math.max(0, Math.min(frame.cutHeight - 1, y + dy));

    sum += rows[sy * frame.cutWidth + x] * WEIGHTS[dy + 2];
  }

  return sum / 256;
}
