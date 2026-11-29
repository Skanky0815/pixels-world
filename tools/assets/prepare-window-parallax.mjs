import fs from 'node:fs';
import console from 'node:console';
import { fileURLToPath, URL } from 'node:url';
import { PNG } from 'pngjs';

const root = fileURLToPath(
  new URL('../../assets/environment/window-parallax-v1/', import.meta.url),
);
const source = PNG.sync.read(fs.readFileSync(`${root}sources/window-outside-source-v1.png`));
const output = new PNG({ width: 384, height: 256 });
for (let y = 0; y < output.height; y++)
  for (let x = 0; x < output.width; x++) {
    const sx = Math.floor(((x + 0.5) * source.width) / output.width);
    const sy = Math.floor(((y + 0.5) * source.height) / output.height);
    const input = (sy * source.width + sx) * 4;
    if (source.data[input + 3] !== 255) throw new Error('Outdoor panorama must be opaque');
    source.data.copy(output.data, (y * output.width + x) * 4, input, input + 4);
  }
fs.writeFileSync(`${root}window-outside-v1.png`, PNG.sync.write(output));
fs.writeFileSync(
  `${root}metadata-v1.json`,
  JSON.stringify(
    {
      source: 'sources/window-outside-source-v1.png',
      sourceWidth: source.width,
      sourceHeight: source.height,
      width: output.width,
      height: output.height,
      alpha: 255,
      sampling: 'nearest-neighbor; sampled RGBA preserved',
    },
    null,
    2,
  ) + '\n',
);
console.log('Window parallax: 384×256 opaque shared outdoor panorama');
