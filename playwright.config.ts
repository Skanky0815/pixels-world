import { defineConfig, devices } from '@playwright/test';
import { browserProfile, browserServers } from './tools/qa/qa-profiles';

const scope = process.env.E2E_SCOPE || 'all';
const servers = browserServers(scope);

export default defineConfig({
  testDir: './tests/e2e',
  ...browserProfile(scope, process.env.E2E_ORIGIN_SCOPE || 'both'),
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  updateSnapshots: 'none',
  // CI parallelizes across runners; software rendering needs an uncontended worker.
  workers: process.env.CI ? 1 : 2,
  timeout: 60_000,
  expect: { timeout: 5_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-reports/playwright.xml', includeProjectInTestName: true }],
  ],
  use: {
    baseURL: 'http://127.0.0.1:4174',
    deviceScaleFactor: 1,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: process.env.E2E_TABLET_WEBKIT
    ? [
        {
          name: 'webkit',
          use: { ...devices['Desktop Safari'] },
          testMatch: '**/play/tablet-layout.spec.ts',
        },
      ]
    : [
        {
          name: 'chromium',
          use: {
            ...devices['Desktop Chrome'],
            // Native WebAudio läuft gegen Chromiums virtuellen Ausgabestream statt gegen schlafende oder fehlende Host-Hardware.
            launchOptions: { args: ['--disable-audio-output'] },
          },
        },
      ],
  webServer: [
    ...(servers.offline
      ? [
          {
            command: 'node tests/e2e/support/fixtures/pwa-update-server.mjs',
            url: 'http://127.0.0.1:4178/',
            reuseExistingServer: false,
            timeout: 60_000,
          },
          {
            command:
              'npm exec vite build -- --outDir dist-pwa-root && npm exec vite preview -- --host 127.0.0.1 --port 4177 --strictPort --outDir dist-pwa-root',
            url: 'http://127.0.0.1:4177/',
            reuseExistingServer: false,
            timeout: 60_000,
          },
        ]
      : []),
    ...(servers.dev
      ? [
          {
            command: 'npm run dev -- --port 4176 --strictPort',
            url: 'http://127.0.0.1:4176/animation-compare.html',
            reuseExistingServer: false,
            timeout: 60_000,
          },
          {
            // Rendering pilots need the immutable observer; ordinary DEV stays uninstrumented.
            command: 'npm run dev -- --mode e2e --port 4179 --strictPort',
            url: 'http://127.0.0.1:4179/play.html',
            reuseExistingServer: false,
            timeout: 60_000,
          },
        ]
      : []),
    {
      command:
        'npm run build:e2e && npm exec vite preview -- --host 127.0.0.1 --port 4174 --strictPort --outDir dist-e2e',
      url: 'http://127.0.0.1:4174',
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      // The E2E build above is the mandatory shared typecheck for this test run.
      command:
        'npm exec vite build -- --base=/pixels-world/ && npm exec vite preview -- --base=/pixels-world/ --host 127.0.0.1 --port 4175 --strictPort',
      url: 'http://127.0.0.1:4175/pixels-world/',
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
