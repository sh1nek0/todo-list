export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'tofo.theme';

/** Явный выбор важнее системной темы; недоступное хранилище не мешает открытию страницы. */
export function readTheme(): Theme {
  try {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
  } catch {
    // В приватном режиме настройки могут быть доступны только в памяти вкладки.
  }

  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Атрибут переключает CSS-переменные, а метатег задаёт цвет панели мобильного браузера. */
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    'content', theme === 'dark' ? '#141722' : '#f7f8fc',
  );
}
