import { StrictMode } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../../app/App';
import { TASKS_STORAGE_KEY } from '../lib/taskStorage';
import { loadBoard } from '../../board/lib/boardStorage';

// Повторные вызовы StrictMode помогают проверить, что инициализация не затирает данные.
function renderApp() {
  return render(<StrictMode><App /></StrictMode>);
}

describe('Работа со списком задач', () => {
  it('добавляет задачу по Enter, обрезает пробелы и возвращает фокус в поле', async () => {
    const user = userEvent.setup();
    renderApp();
    const input = screen.getByRole('textbox', { name: 'Что нужно сделать?' });

    await user.type(input, '  Прочитать книгу  {Enter}');

    expect(screen.getByRole('checkbox', { name: 'Прочитать книгу' })).not.toBeChecked();
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(loadBoard().lists[0]?.tasks[0]?.title).toBe('Прочитать книгу');
  });

  it('не добавляет пустую задачу и строку из пробелов', async () => {
    const user = userEvent.setup();
    renderApp();
    const button = screen.getByRole('button', { name: 'Добавить' });
    expect(button).toBeDisabled();

    await user.type(screen.getByRole('textbox', { name: 'Что нужно сделать?' }), '   {Enter}');

    expect(button).toBeDisabled();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(window.localStorage.getItem(TASKS_STORAGE_KEY)).toBeNull();
  });

  it('переключает выполнение в обе стороны и фильтрует задачи', async () => {
    const user = userEvent.setup();
    renderApp();
    const input = screen.getByRole('textbox', { name: 'Что нужно сделать?' });
    await user.type(input, 'Купить продукты{Enter}');
    await user.type(input, 'Полить цветы{Enter}');
    await user.click(screen.getByRole('checkbox', { name: 'Купить продукты' }));

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
    await user.click(screen.getByRole('button', { name: /^В работе/ }));
    expect(screen.queryByRole('checkbox', { name: 'Купить продукты' })).not.toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Полить цветы' })).not.toBeChecked();

    await user.click(screen.getByRole('button', { name: /^Готово/ }));
    const completedTask = screen.getByRole('checkbox', { name: 'Купить продукты' });
    expect(completedTask).toBeChecked();
    await user.click(completedTask);

    expect(screen.getByText('Ваши победы будут здесь')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Все/ }));
    expect(screen.getByRole('checkbox', { name: 'Купить продукты' })).not.toBeChecked();
  });

  it('восстанавливает задачи и их статус после повторного открытия, сохраняет удаление', async () => {
    const user = userEvent.setup();
    const firstMount = renderApp();
    await user.type(screen.getByRole('textbox', { name: 'Что нужно сделать?' }), 'Отправить тестовое задание{Enter}');
    await user.type(screen.getByRole('textbox', { name: 'Что нужно сделать?' }), 'Проверить сборку{Enter}');
    await user.click(screen.getByRole('checkbox', { name: 'Проверить сборку' }));
    firstMount.unmount();

    const secondMount = renderApp();
    expect(screen.getByRole('checkbox', { name: 'Проверить сборку' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Отправить тестовое задание' })).not.toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Удалить задачу «Проверить сборку»' }));
    secondMount.unmount();

    renderApp();
    const list = screen.getByRole('list', { name: 'Список задач' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(1);
    expect(screen.queryByRole('checkbox', { name: 'Проверить сборку' })).not.toBeInTheDocument();
  });

  it('показывает новую задачу при добавлении из фильтра выполненных', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: /^Готово/ }));
    await user.type(screen.getByRole('textbox', { name: 'Что нужно сделать?' }), 'Новая задача{Enter}');

    expect(screen.getByRole('checkbox', { name: 'Новая задача' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Все/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('предупреждает об ошибке записи и продолжает работать в памяти', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    const user = userEvent.setup();
    renderApp();
    await user.type(screen.getByRole('textbox', { name: 'Что нужно сделать?' }), 'Важное дело{Enter}');

    expect(screen.getByRole('checkbox', { name: 'Важное дело' })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Не удалось сохранить задачи');

    vi.restoreAllMocks();
    await user.click(screen.getByRole('checkbox', { name: 'Важное дело' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(loadBoard().lists[0]?.tasks[0]?.completed).toBe(true);
  });

  it('не затирает повреждённую запись при открытии приложения', () => {
    window.localStorage.setItem(TASKS_STORAGE_KEY, '{broken-json');
    renderApp();

    expect(screen.getByRole('alert')).toHaveTextContent('Не удалось загрузить сохранённые задачи');
    expect(window.localStorage.getItem(TASKS_STORAGE_KEY)).toBe('{broken-json');
  });

  it('выводит текст задачи как текст, не исполняя HTML', async () => {
    const user = userEvent.setup();
    renderApp();
    const title = '<img src=x onerror=alert(1)>';
    await user.type(screen.getByRole('textbox', { name: 'Что нужно сделать?' }), `${title}{Enter}`);

    expect(screen.getByRole('checkbox', { name: title })).toBeInTheDocument();
    expect(document.querySelector('img')).toBeNull();
  });
});
