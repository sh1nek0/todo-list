import { defineConfig, devices } from '@playwright/test';

// Браузерные проверки отделены от Vitest и запускаются против собранного приложения.
export default defineConfig({
  testDir: './e2e',
  outputDir: './artifacts/e2e',
  workers: 1, // Последовательный запуск не перегружает локальную среду браузерами.
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    // Сохраняем диагностику только при падении; успешные тесты не создают скриншоты.
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    // Playwright сам управляет сервером; в локальной работе можно переиспользовать запущенный.
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
});
