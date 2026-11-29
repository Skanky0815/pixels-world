import { defineConfig, devices } from '@playwright/test';
import { browserProfile } from './tools/qa/qa-profiles';

const scope = process.env.E2E_SCOPE || 'all';

export default defineConfig({
  testDir: './tests/e2e',
  ...browserProfile(scope),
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
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], launchOptions: { args: ['--disable-audio-output'] } },
    },
  ],
  webServer: [
    ...(scope !== 'round'
      ? [
          {
            command: 'npm run dev -- --port 4176 --strictPort',
            url: 'http://127.0.0.1:4176/interactable-playground.html',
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
    ...(scope !== 'testroom'
      ? [
          {
            command:
              'npm exec vite build -- --base=/pixels-world/ && npm exec vite preview -- --base=/pixels-world/ --host 127.0.0.1 --port 4175 --strictPort',
            url: 'http://127.0.0.1:4175/pixels-world/',
            reuseExistingServer: false,
            timeout: 60_000,
          },
        ]
      : []),
  ],
});
