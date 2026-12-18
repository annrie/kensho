import { defineConfig, devices } from '@playwright/test'

const port = Number(process.env.PORT ?? 4178)

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'test-results',
  reporter: 'list',
  fullyParallel: true,
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    // スクリーンショットの条件をそろえる
    viewport: { width: 1200, height: 560 },
    deviceScaleFactor: 2,
    colorScheme: 'light',
    locale: 'ja-JP',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1200, height: 560 }, deviceScaleFactor: 2 } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1200, height: 560 }, deviceScaleFactor: 2 } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1200, height: 560 }, deviceScaleFactor: 2 } },
  ],
  webServer: {
    command: 'node scripts/serve.ts',
    url: `http://127.0.0.1:${port}/cases.json`,
    reuseExistingServer: false,
    env: { PORT: String(port) },
  },
})
