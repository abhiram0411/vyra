import { existsSync } from 'node:fs'
import { defineConfig } from '@playwright/test'

const url = 'http://127.0.0.1:4173'

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/*.e2e.ts',
  workers: 1,
  forbidOnly: true,
  reporter: 'list',
  timeout: 45_000,
  use: {
    baseURL: url,
    actionTimeout: 10_000,
    launchOptions: {
      executablePath: existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined,
    },
    viewport: { width: 1440, height: 960 },
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    colorScheme: 'light',
    reducedMotion: 'reduce',
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4173 --strictPort',
    url: url + '/api/local',
    reuseExistingServer: false,
    env: { VYRA_DB: 'memory://', VITE_SUPABASE_URL: '', VITE_SUPABASE_PUBLISHABLE_KEY: '' },
  },
})
