/** Clear a complete destination cell before replacing an RGBA pose, including transparent areas. */
export function clearAtlasCell(sheet, data, target) {
  for (let y = 0; y < data.frameHeight; y++) {
    const offset =
      ((Math.floor(target / data.columns) * data.frameHeight + y) * sheet.width +
        (target % data.columns) * data.frameWidth) *
      4;
    sheet.data.fill(0, offset, offset + data.frameWidth * 4);
  }
}

/** A planted supporting boot is the stable horizontal registration feature. */
export function atlasFootAnchor(sheet, data, frame) {
  let sum = 0,
    count = 0;
  for (let y = data.soleRow - 39; y <= data.soleRow; y++)
    for (let x = 0; x < data.frameWidth; x++) {
      const offset =
        ((Math.floor(frame / data.columns) * data.frameHeight + y) * sheet.width +
          (frame % data.columns) * data.frameWidth +
          x) *
        4;
      if (!sheet.data[offset + 3]) continue;
      sum += x;
      count++;
    }
  if (!count) throw new Error(`Missing supporting boot: ${frame}`);
  return sum / count;
}
