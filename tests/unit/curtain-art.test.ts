import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import {
  curtainTearPosition,
  curtainFabricArea,
  curtainTearSize,
  type TearMark,
} from '../../game/play/objects/curtain-tear-position.ts';

function art(name: string) {
  return PNG.sync.read(
    readFileSync(new URL(`../../assets/objects/curtain/curtain-${name}.png`, import.meta.url)),
  );
}

// eslint-disable-next-line max-lines-per-function -- Beide tatsächlichen Exportdateien werden gemeinsam auf Zellmaße und Alpha geprüft.
test('Vorhang und Risspatch besitzen ihre transparenten Exportzellen', () => {
  for (const [name, width, height] of [
    ['rust', 56, 178],
    ['tear', 12, 20],
  ] as const) {
    const image = art(name);
    const alpha = [...image.data].filter((_, index) => index % 4 === 3);

    assert.deepEqual([image.width, image.height], [width, height]);
    assert.ok(alpha.includes(0) && alpha.some((value) => value > 0));
  }
});

// eslint-disable-next-line max-lines-per-function -- Acht wiederholte Kontakte an allen Rändern sichern freie, vollständige Patchpositionen statt Stapeln oder Überschreiten der Kletterfläche.
test('Acht Vorhangrisse bleiben getrennt innerhalb der Fläche', () => {
  const area = { x: 120, y: 80, width: 112, height: 356 };
  const size = curtainTearSize(area);

  for (const [x, y] of [
    [0, 0],
    [300, 600],
    [160, 210],
  ]) {
    const marks: TearMark[] = [];

    for (let stage = 0; stage < 8; stage++) {
      const mark = curtainTearPosition(area, x, y, marks);

      assert.ok(mark);
      assert.ok(
        mark.x - size.width / 2 >= area.x && mark.x + size.width / 2 <= area.x + area.width,
      );
      assert.ok(mark.y >= area.y && mark.y + size.height <= area.y + area.height);
      assert.ok(
        marks.every(
          (other) =>
            Math.abs(other.x - mark.x) >= size.width || Math.abs(other.y - mark.y) >= size.height,
        ),
      );
      marks.push(mark);
    }
  }
});

test('Kleine eigene Vorhänge begrenzen die Grafik auf ihre bestehenden Bounds', () => {
  const area = { x: 0, y: 0, width: 16, height: 42 };

  assert.deepEqual(curtainTearSize(area), { width: 16, height: 40 });
  const mark = curtainTearPosition(area, 0, 0, []);

  assert.deepEqual(mark, { x: 8, y: 0 });
  assert.equal(curtainTearPosition(area, 0, 0, [mark]), undefined);
});

// eslint-disable-next-line max-lines-per-function -- Beide kurzen Stoffflächen behalten acht getrennte Risse vollständig innerhalb ihrer Bounds.
test('Acht Risse passen auch in beide kurzen Schlafzimmer-Vorhänge ohne Überlappung', () => {
  for (const x of [186, 326]) {
    const area = { x, y: 100, width: 40, height: 120 };
    const marks: TearMark[] = [];

    assert.deepEqual(curtainTearSize(area, 8), { width: 18, height: 26 });

    for (let i = 0; i < 8; i++) {
      const mark = curtainTearPosition(area, x + 20, 150, marks, 8);

      assert.ok(mark);
      assert.ok(mark.x >= x + 9 && mark.x <= x + 31);
      assert.ok(mark.y >= 100 && mark.y + 26 <= 220);
      marks.push(mark);
    }

    assert.equal(new Set(marks.map((m) => `${m.x}/${m.y}`)).size, 8);
  }
});

// eslint-disable-next-line max-lines-per-function -- Beide Produktionsstoffe prüfen sämtliche Risspixel gegen die tatsächliche opake Bildfläche.
test('Produktionsrisse bleiben auch an Randkontakten vollständig auf sichtbarem Stoff', () => {
  for (const [name, width, height] of [
    ['curtain-rust', 80, 356],
    ['bedroom-curtain', 40, 120],
  ] as const) {
    const cloth = PNG.sync.read(
      readFileSync(
        new URL(`../../assets/environment/overhaul-v1/exports/${name}.png`, import.meta.url),
      ),
    );
    const area = curtainFabricArea({ x: 0, y: 0, width, height });
    const size = curtainTearSize(area, 8);
    const marks: TearMark[] = [];

    for (let stage = 0; stage < 8; stage++) {
      const mark = curtainTearPosition(
        area,
        stage % 2 ? -100 : width + 100,
        (stage * height) / 8,
        marks,
        8,
      );

      assert.ok(mark);
      marks.push(mark);

      assertOpaqueCloth(cloth, { width, height }, mark, size);
    }
  }
});

// eslint-disable-next-line max-lines-per-function -- Beide Produktionsraster prüfen gemeinsam transparente Schnittkanten statt Stoffflächen.
test('Produktionsrisse sind schmale Schnitte mit überwiegend transparentem Umfeld', () => {
  for (const name of ['curtain-tear', 'bedroom-curtain-tear']) {
    const image = PNG.sync.read(
      readFileSync(
        new URL(`../../assets/environment/overhaul-v1/exports/${name}.png`, import.meta.url),
      ),
    );
    let filled = 0;

    for (let index = 3; index < image.data.length; index += 4) if (image.data[index] > 0) filled++;
    assert.ok(filled > 0 && filled < image.width * image.height * 0.35);
  }
});

// eslint-disable-next-line max-lines-per-function -- Parametrisierte Rasterabtastung prüft die ganze sichtbare Auflage gegen den echten Alphakanal.
function assertOpaqueCloth(
  image: PNG,
  area: { width: number; height: number },
  mark: TearMark,
  size: { width: number; height: number },
) {
  for (let y = mark.y; y < mark.y + size.height; y += 0.5)
    for (let x = mark.x - size.width / 2; x < mark.x + size.width / 2; x += 0.5) {
      const index =
        (Math.floor((y / area.height) * image.height) * image.width +
          Math.floor((x / area.width) * image.width)) *
        4;

      assert.ok(image.data[index + 3] >= 192, `${x}/${y} liegt außerhalb des Stoffs`);
    }
}
