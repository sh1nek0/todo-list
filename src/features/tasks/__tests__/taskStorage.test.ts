import { describe, expect, it, vi } from 'vitest';
import { loadTasks, TASKS_STORAGE_KEY } from '../lib/taskStorage';
import type { Task } from '../model/task';

const task: Task = {
  id: 'task-1',
  title: 'Проверить проект',
  completed: false,
  createdAt: '2026-12-02T10:00:00.000Z',
};

// Проверяем контракт хранилища отдельно от интерфейса, включая повреждённые данные и отказ доступа.
describe('Хранение задач', () => {
  it('возвращает пустой список при первом запуске', () => {
    expect(loadTasks()).toEqual({ tasks: [], error: null });
  });

  it('читает прежний версионированный документ, включая пустой список', () => {
    window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify({ version: 1, tasks: [task] }));
    expect(loadTasks()).toEqual({ tasks: [task], error: null });
    expect(JSON.parse(window.localStorage.getItem(TASKS_STORAGE_KEY)!)).toEqual({
      version: 1,
      tasks: [task],
    });

    window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify({ version: 1, tasks: [] }));
    expect(loadTasks()).toEqual({ tasks: [], error: null });
  });

  it.each([
    ['неизвестную версию', { version: 2, tasks: [task] }],
    ['пустой заголовок', { version: 1, tasks: [{ ...task, title: '  ' }] }],
    ['неверный статус', { version: 1, tasks: [{ ...task, completed: 'true' }] }],
    ['неверную дату', { version: 1, tasks: [{ ...task, createdAt: 'yesterday' }] }],
    ['повторяющиеся ID', { version: 1, tasks: [task, task] }],
    ['неверную структуру', null],
  ])('отклоняет %s без изменения исходных данных', (_label, payload) => {
    const raw = JSON.stringify(payload);
    window.localStorage.setItem(TASKS_STORAGE_KEY, raw);

    expect(loadTasks()).toEqual({ tasks: [], error: expect.any(String) });
    expect(window.localStorage.getItem(TASKS_STORAGE_KEY)).toBe(raw);
  });

  it('обрабатывает запрещённый доступ к localStorage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Access denied', 'SecurityError');
    });

    expect(loadTasks()).toEqual({ tasks: [], error: expect.any(String) });
  });
});
