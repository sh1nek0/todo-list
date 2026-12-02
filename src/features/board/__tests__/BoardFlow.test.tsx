import { StrictMode } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../../../app/App';
import { BOARD_STORAGE_KEY, loadBoard } from '../lib/boardStorage';

const renderApp = () => render(<StrictMode><App /></StrictMode>);

describe('Работа с несколькими списками', () => {
  it('создаёт независимые списки, переименовывает, сохраняет и удаляет целое окно', async () => {
    const user = userEvent.setup();
    const firstMount = renderApp();
    const original = screen.getByRole('region', { name: 'Список «Мои задачи»' });
    await user.type(within(original).getByRole('textbox', { name: 'Что нужно сделать?' }), 'Первое дело{Enter}');
    await user.click(screen.getByRole('button', { name: 'Новый список' }));
    const second = screen.getByRole('region', { name: 'Список «Список 2»' });
    await user.type(within(second).getByRole('textbox', { name: 'Что нужно сделать?' }), 'Второе дело{Enter}');
    const title = within(second).getByRole('textbox', { name: 'Название списка «Список 2»' });
    await user.clear(title);
    await user.type(title, 'Покупки{Enter}');
    expect(within(original).queryByRole('checkbox', { name: 'Второе дело' })).not.toBeInTheDocument();
    firstMount.unmount();

    renderApp();
    const restored = screen.getByRole('region', { name: 'Список «Покупки»' });
    expect(within(restored).getByRole('checkbox', { name: 'Второе дело' })).not.toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Удалить список «Покупки»' }));
    expect(loadBoard().lists).toHaveLength(1);
    expect(screen.getByRole('checkbox', { name: 'Первое дело' })).toBeVisible();
  });

  it('меняет размер селектом, а положение — с клавиатуры', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Размер списка' }), 'small');
    const handle = screen.getByRole('button', { name: 'Переместить список «Мои задачи»' });
    handle.focus();
    await user.keyboard('{ArrowRight}{Shift>}{ArrowDown}{/Shift}');
    expect(loadBoard().lists[0]).toMatchObject({ width: 300, height: 400, x: 34, y: 25 });
    await user.click(screen.getByRole('button', { name: 'Параметры' }));
    // Повторный ввод значения ниже минимума тоже должен показывать фактический размер окна.
    for (let attempt = 0; attempt < 2; attempt++) {
      const width = screen.getByRole('spinbutton', { name: 'Ширина' });
      await user.clear(width);
      await user.type(width, '100{Enter}');
      expect(screen.getByRole('spinbutton', { name: 'Ширина' })).toHaveValue(280);
      expect(loadBoard().lists[0]?.width).toBe(280);
    }
  });

  it('не перезаписывает повреждённое полотно при начальном рендере в StrictMode', () => {
    window.localStorage.setItem(BOARD_STORAGE_KEY, '{broken');
    renderApp();
    expect(screen.getByRole('alert')).toHaveTextContent('Не удалось загрузить сохранённое полотно');
    expect(window.localStorage.getItem(BOARD_STORAGE_KEY)).toBe('{broken');
  });
});
