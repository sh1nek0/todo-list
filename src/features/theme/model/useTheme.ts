import { useLayoutEffect, useState } from 'react';
import { applyTheme, readTheme, THEME_STORAGE_KEY } from './theme';

/** Состояние темы принадлежит переключателю и сохраняется отдельно от списка задач. */
export function useTheme() {
  const [theme, setTheme] = useState(readTheme);

  useLayoutEffect(() => {
    applyTheme(theme);
  }, [theme]);

  function toggleTheme() {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Переключение работает и при запрете записи, но только до закрытия страницы.
    }
  }

  return { theme, toggleTheme };
}
