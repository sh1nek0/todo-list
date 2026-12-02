import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

// В jsdom нет геометрии и прокрутки; настоящие жесты и viewport проверяются Playwright.
HTMLElement.prototype.scrollTo = () => {};

// Каждый сценарий получает пустое хранилище и не зависит от порядка запуска тестов.
beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

// Убираем смонтированные компоненты вместе с их эффектами и обработчиками.
afterEach(() => {
  cleanup();
});
