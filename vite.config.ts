import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Общая конфигурация сборки приложения и тестов компонентов в jsdom.
export default defineConfig({
  plugins: [react()],
  base: './', // Относительные пути позволяют публиковать сборку в подпапке проекта.
  server: {
    // Отчёты Playwright не должны вызывать перезагрузку открытого приложения при разработке.
    watch: { ignored: ['**/artifacts/**'] },
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}'], // e2e-сценарии запускает отдельный runner Playwright.
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    clearMocks: true,
    restoreMocks: true,
  },
});
