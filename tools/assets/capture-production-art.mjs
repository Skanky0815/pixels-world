import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve, relative } from 'node:path';
import { URL, fileURLToPath } from 'node:url';
import console from 'node:console';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { PNG } from 'pngjs';

// Actual production UI only: clock/random are browser boundaries, never game setters.
const { values } = parseArgs({
  options: {
    url: { type: 'string', default: 'http://127.0.0.1:5405/pixels-world/' },
    dist: { type: 'string', default: 'dist' },
    only: { type: 'string' },
    room: { type: 'string', default: 'living-room' },
  },
});
const selected = new Set(values.only?.split(',') ?? []);
const roomIds = ['living-room', 'kitchen', 'bedroom', 'study'];
assert.ok(
  [...selected].every((name) => [...roomIds, 'banner', 'pixel-and-sara', 'album'].includes(name)),
  'Unknown capture target',
);
assert.ok(roomIds.includes(values.room), 'Unknown character capture room');
assert.ok(
  values.room === 'living-room' || (values.only && !selected.has('album')),
  'Album route requires the living room',
);
const origin = new URL(values.url.endsWith('/') ? values.url : `${values.url}/`);
assert.ok(
  ['127.0.0.1', 'localhost', '[::1]'].includes(origin.hostname),
  'Use a local production preview',
);
const root = fileURLToPath(new URL('../../', import.meta.url));
const dist = resolve(root, values.dist);
const viewport = { width: 1280, height: 800 };
const seed = 91;
const source = await globalThis.fetch(new URL('play.html', origin)).then((response) => {
  assert.ok(response.ok, 'Production play.html must be reachable');
  return response.text();
});
assert.ok(!source.includes('/@vite/client'), 'A production preview is required, not Vite DEV');
const hash = (data) => createHash('sha256').update(data).digest('hex');
const buildFiles = [];
function inventory(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) inventory(path);
    else if (entry.isFile()) buildFiles.push([relative(dist, path), hash(readFileSync(path))]);
  }
}
inventory(dist);
buildFiles.sort(([a], [b]) => a.localeCompare(b));
const metadata = {
  source: 'Native PNG screenshots of the local production build; no compositing or image edits',
  command: `node tools/assets/capture-production-art.mjs --url ${origin.href} --dist ${values.dist}${values.only ? ` --only ${values.only} --room ${values.room}` : ''}`,
  viewport,
  deviceScaleFactor: 1,
  browser: 'Chromium / Playwright',
  locale: 'de-DE',
  browserClock: '2026-11-29T12:00:00.000Z; explicit runFor only',
  randomSeed: seed,
  sourceRevision: execFileSync('git', ['rev-parse', 'HEAD'], {
    cwd: root,
    encoding: 'utf8',
  }).trim(),
  sourceWorkingTreeDirty: Boolean(
    execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).trim(),
  ),
  buildManifestSha256: hash(JSON.stringify(buildFiles)),
  captures: [],
};
const browser = await chromium.launch();
const pages = [];

async function until(page, predicate, description, step = 32, maximum = 30_000) {
  for (let elapsed = 0; elapsed <= maximum; elapsed += step) {
    if (await predicate()) return;
    await page.clock.runFor(step);
  }
  throw new Error(`Visible production state not reached: ${description}`);
}
async function press(page, key, duration = 100) {
  await page.keyboard.down(key);
  await page.clock.runFor(duration);
  await page.keyboard.up(key);
}
async function openRoom(room, camera = room === 'living-room' ? 'follow' : 'room') {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    locale: 'de-DE',
    timezoneId: 'Europe/Berlin',
  });
  const page = await context.newPage();
  const failures = [];
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('requestfailed', (request) =>
    failures.push(`${request.url()}: ${request.failure()?.errorText}`),
  );
  page.on('response', (response) => {
    if (response.status() >= 400) failures.push(`HTTP ${response.status()}: ${response.url()}`);
  });
  await page.clock.install({ time: new Date('2026-11-29T12:00:00Z') });
  await page.clock.pauseAt(new Date('2026-11-29T12:00:01Z'));
  await page.addInitScript((initial) => {
    let state = initial;
    Math.random = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }, seed);
  const url = new URL('play.html', origin);
  if (camera === 'room') url.searchParams.set('camera', 'room');
  await page.goto(url.href);
  await until(
    page,
    async () => !(await page.locator('#loading-screen').count()),
    'loading finished',
  );
  assert.equal(
    await page.evaluate(() => '__pixelTest' in globalThis),
    false,
    'Production must not expose the E2E observer',
  );
  await page.locator('[data-menu-play]').click();
  await page.locator(`[data-room-choice="${room}"]`).click();
  await page.locator(`[data-room-start="${room}"]`).click();
  await until(page, () => page.locator('.start-screen').isVisible(), 'room introduction');
  await page.locator('#game').focus();
  await press(page, 'Space');
  await until(
    page,
    async () => !(await page.locator('.start-screen').isVisible()),
    'round started',
  );
  await page.clock.runFor(2200);
  const session = {
    page,
    context,
    room,
    camera,
    failures,
    actions: [
      'Hauptmenü: Spielen',
      `Zimmerwahl: ${room}`,
      'Zimmer betreten',
      'Leertaste: Runde starten',
      '2200 ms normale Spielzeit',
    ],
  };
  pages.push(session);
  return session;
}
async function capture(session, filename, selector = '#game') {
  const { page, failures } = session;
  assert.deepEqual(failures, [], 'No browser errors or missing resources');
  await page
    .locator(selector)
    .locator('img')
    .evaluateAll((images) =>
      Promise.all(
        images.filter((image) => image.getClientRects().length).map((image) => image.decode()),
      ),
    );
  const bounds = await page.locator(selector).boundingBox();
  assert.ok(bounds && bounds.width > 0 && bounds.height > 0, `Visible capture target: ${selector}`);
  const captureViewport = page.viewportSize() ?? viewport;
  const x = Math.max(0, Math.round(bounds.x)),
    y = Math.max(0, Math.round(bounds.y));
  const png = await page.screenshot({
    type: 'png',
    clip: {
      x,
      y,
      width: Math.min(captureViewport.width - x, Math.round(bounds.width)),
      height: Math.min(captureViewport.height - y, Math.round(bounds.height)),
    },
    animations: 'allow',
  });
  const target = resolve(root, filename);
  writeFileSync(target, png);
  const image = PNG.sync.read(png);
  metadata.captures.push({
    file: filename,
    room: session.room,
    camera: session.camera,
    selector,
    viewport: captureViewport,
    width: image.width,
    height: image.height,
    sha256: hash(png),
    actions: [...session.actions],
  });
  console.log(`Captured ${filename} (${image.width}×${image.height})`);
}
async function rooms() {
  for (const room of ['living-room', 'kitchen', 'bedroom', 'study']) {
    if (values.only && !selected.has(room) && !(room === 'living-room' && selected.has('banner')))
      continue;
    const session = await openRoom(room);
    if (room === 'kitchen') {
      await session.page.keyboard.down('ArrowRight');
      await press(session.page, 'Space', 450);
      await session.page.keyboard.up('ArrowRight');
      await session.page.clock.runFor(1200);
      session.actions.push('450 ms echter Sprung nach rechts zum Hocker', '1200 ms Landung');
    }
    if (!values.only || selected.has(room)) await capture(session, `assets/landing/${room}.png`);
    if (room === 'living-room' && (!values.only || selected.has('banner'))) {
      await press(session.page, 'ArrowRight', 3000);
      await press(session.page, 'ArrowUp', 900);
      await session.page.clock.runFor(100);
      session.actions.push(
        '3000 ms echte Rechts-Eingabe zum Vorhang',
        '900 ms hochklettern',
        '100 ms Ausklang',
      );
      await session.page.setViewportSize({ width: 1280, height: 560 });
      await session.page.clock.runFor(250);
      session.actions.push('Breites reales Spielfenster1280×560, 250 ms Kameranachlauf');
      await capture(session, 'assets/banner.png');
    }
    await session.context.close();
  }
}
async function charactersAndAlbum() {
  const session = await openRoom(values.room);
  const page = session.page;
  if (values.room === 'living-room') {
    await press(page, 'ArrowRight', 420);
    session.actions.push('420 ms rechts neben das Sofa');
  }
  await page.clock.runFor(5000);
  session.actions.push('5000 ms normale Spielzeit im gewählten Raum');
  await until(
    page,
    async () => (await page.locator('.mobile-hint').textContent())?.includes('Weiter'),
    'Sara dialogue and Pixel seated',
    1000,
    160_000,
  );
  session.actions.push(
    'Normale Produktionsrunde bis zur Heimkehr durch Browser-Uhr vorgerückt; kein Debug-/Kurzrundenprofil',
  );
  await page.clock.runFor(1800);
  session.actions.push(
    'Schaltbewegung abgeschlossen; Deckenlicht eingeschaltet; 1800 ms für auslaufenden Phasenhinweis',
  );
  if (!values.only || selected.has('pixel-and-sara'))
    await capture(session, 'assets/landing/pixel-and-sara.png');
  if (values.only && !selected.has('album')) {
    await session.context.close();
    return;
  }
  await press(page, 'Space');
  const arrows = { '←': 'ArrowLeft', '↑': 'ArrowUp', '→': 'ArrowRight', '↓': 'ArrowDown' };
  for (let attempt = 0; attempt < 240; attempt++) {
    if (await page.locator('.mobile-result:not([hidden])').isVisible()) break;
    const key = (await page.locator('.mobile-key').textContent())?.trim();
    const hint = await page.locator('.mobile-hint').textContent();
    if (arrows[key]) await press(page, arrows[key]);
    else if (hint?.includes('␣')) await press(page, 'Space');
    else await page.clock.runFor(100);
  }
  assert.equal(
    await page.locator('.mobile-result:not([hidden])').getAttribute('data-outcome'),
    'success',
    'Album capture requires an actually successful reconciliation',
  );
  session.actions.push(
    'Versöhnung durch die jeweils sichtbar angezeigten Pfeiltasten und reguläre Leertasten erfolgreich gespielt',
  );
  await page.clock.runFor(3500);
  await page.locator('.game-header .pause-toggle').click();
  await page.locator('[data-pause-album]').click();
  await until(page, () => page.locator('.album-screen').isVisible(), 'album opened from main menu');
  assert.equal(
    await page.locator('.album-tile img').count(),
    1,
    'Exactly one genuinely confirmed discovery; remaining entries stay secret',
  );
  assert.match(
    await page.locator('.album-tile img').getAttribute('src'),
    /\/couch-(cozy|worn)-/,
    'The confirmed discovery must be the scratched sofa',
  );
  session.actions.push('Hauptmenü → Album; genau ein bestätigter Fund und übrige Einträge geheim');
  await capture(session, 'assets/landing/album.png', '.album-screen');
  await session.context.close();
}
try {
  await rooms();
  if (!values.only || selected.has('pixel-and-sara') || selected.has('album'))
    await charactersAndAlbum();
  const metadataFile = resolve(root, 'assets/landing/capture-metadata-v2.json');
  let output = metadata;
  if (values.only) {
    output = JSON.parse(readFileSync(metadataFile, 'utf8'));
    const { captures, ...provenance } = metadata;
    const replacement = new Map(
      captures.map((capture) => [capture.file, { ...capture, provenance }]),
    );
    output.captures = output.captures.map((capture) => replacement.get(capture.file) ?? capture);
    output.provenancePolicy =
      'Per-capture provenance overrides the shared provenance for individually refreshed images.';
  }
  writeFileSync(metadataFile, JSON.stringify(output, null, 2) + '\n');
} finally {
  await browser.close();
}
