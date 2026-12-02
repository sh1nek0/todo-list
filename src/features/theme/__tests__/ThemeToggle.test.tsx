import { StrictMode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from '../ThemeToggle';
import { THEME_STORAGE_KEY } from '../model/theme';

function renderToggle() {
  return render(<StrictMode><ThemeToggle /></StrictMode>);
}

afterEach(() => vi.unstubAllGlobals());

describe('Переключение темы', () => {
  it('сохраняет обе темы и восстанавливает выбор при повторном открытии', async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
    const user = userEvent.setup();
    const firstMount = renderToggle();
    await user.click(screen.getByRole('button', { name: 'Включить тёмную тему' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    firstMount.unmount();

    const secondMount = renderToggle();
    await user.click(screen.getByRole('button', { name: 'Включить светлую тему' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    secondMount.unmount();

    renderToggle();
    expect(screen.getByRole('button', { name: 'Включить тёмную тему' })).toBeVisible();
  });

  it('использует системную тему при неверной записи, а явный выбор имеет приоритет', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
    window.localStorage.setItem(THEME_STORAGE_KEY, 'unknown');
    const firstMount = renderToggle();
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    firstMount.unmount();

    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
    renderToggle();
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });

  it('позволяет переключить тему при недоступном localStorage', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage blocked', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage blocked', 'SecurityError');
    });
    const user = userEvent.setup();
    renderToggle();
    await user.click(screen.getByRole('button', { name: 'Включить тёмную тему' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    await user.click(screen.getByRole('button', { name: 'Включить светлую тему' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });
});
