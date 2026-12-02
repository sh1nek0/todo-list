import type { Task } from './task';

export type TaskAction =
  | { type: 'added'; task: Task }
  | { type: 'toggled'; id: Task['id'] }
  | { type: 'removed'; id: Task['id'] };

/** Чистые переходы состояния: без браузерных API, генерации ID и изменения исходного массива. */
export function tasksReducer(tasks: Task[], action: TaskAction): Task[] {
  switch (action.type) {
    case 'added':
      return [action.task, ...tasks];
    case 'toggled':
      // Выполнение обратимо: запись остаётся в массиве, меняется только её статус.
      return tasks.map((task) =>
        task.id === action.id ? { ...task, completed: !task.completed } : task,
      );
    case 'removed':
      // Удаление окончательное: корзины, архива и истории восстановления нет.
      return tasks.filter((task) => task.id !== action.id);
  }
}
