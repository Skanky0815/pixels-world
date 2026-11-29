import fs from 'node:fs';
import { PNG } from 'pngjs';
import { atlasFootAnchor } from './atlas-cell.mjs';

/** Export coherent corrected poses with one standing scale and fixed supporting boots. */
export function applySaraBellyContact(directory, data) {
  const file = 'sources/sara-belly-contact-source-v2.png';
  const source = PNG.sync.read(fs.readFileSync(`${directory}${file}`));
  const sheet = PNG.sync.read(fs.readFileSync(`${directory}${data.file}`));
  const boxes = Array.from({ length: 8 }, (_, frame) => {
    const box = { left: Infinity, right: -1, top: Infinity, bottom: -1 };
    for (
      let y = Math.round((Math.floor(frame / 4) * source.height) / 2);
      y < Math.round(((Math.floor(frame / 4) + 1) * source.height) / 2);
      y++
    )
      for (
        let x = Math.round(((frame % 4) * source.width) / 4);
        x < Math.round((((frame % 4) + 1) * source.width) / 4);
        x++
      ) {
        if (source.data[(y * source.width + x) * 4 + 3] < 192) continue;
        box.left = Math.min(box.left, x);
        box.right = Math.max(box.right, x);
        box.top = Math.min(box.top, y);
        box.bottom = Math.max(box.bottom, y);
      }
    return box;
  });
  const scale = 480 / (boxes[6].bottom - boxes[6].top + 1);
  const patch = {
    left: 0,
    right: data.frameWidth,
    top: 0,
    bottom: data.frameHeight,
    lowerRight: data.frameWidth,
    taperTop: data.frameHeight,
  };
  data.corrections = [0, 4, 5].map((frame, index) => {
    const target = [2, 4, 5][index];
    const box = boxes[frame];
    let total = 0,
      count = 0;
    for (let y = Math.ceil(box.bottom - 39 / scale); y <= box.bottom; y++)
      for (let x = box.left; x <= box.right; x++) {
        if (source.data[(y * source.width + x) * 4 + 3] < 192) continue;
        total += x;
        count++;
      }
    if (!count) throw new Error('Belly correction has no supporting boot');
    const anchorX =
      total / count - (atlasFootAnchor(sheet, data, target) - data.frameWidth / 2) / scale;
    for (let y = patch.top; y < patch.bottom; y++)
      for (
        let x = patch.left;
        x < Math.max(patch.lowerRight, patch.right - Math.max(0, y - patch.taperTop));
        x++
      ) {
        const sx = Math.round(anchorX + (x - data.frameWidth / 2) / scale);
        const sy = Math.round(box.bottom + (y - data.soleRow) / scale);
        const input = (sy * source.width + sx) * 4;
        const offset =
          ((Math.floor(target / data.columns) * data.frameHeight + y) * sheet.width +
            (target % data.columns) * data.frameWidth +
            x) *
          4;
        sheet.data.fill(0, offset, offset + 4);
        if (
          sx < box.left ||
          sx > box.right ||
          sy < box.top ||
          sy > box.bottom ||
          source.data[input + 3] < 192
        )
          continue;
        source.data.copy(sheet.data, offset, input, input + 3);
        sheet.data[offset + 3] = 255;
      }
    return { source: file, sourceFrame: frame, target, bounds: box, scale, anchorX, patch };
  });
  fs.writeFileSync(`${directory}${data.file}`, PNG.sync.write(sheet));
}
