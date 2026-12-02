import { isTask, type Task } from '../model/task';

// Прежний формат одного списка используется только для безопасного переноса в полотно.
export const TASKS_STORAGE_KEY = 'tofo.tasks.v1';

interface StoredTasks {
  version: 1;
  tasks: Task[];
}

interface LoadResult {
  tasks: Task[];
  error: string | null;
}

function isStoredTasks(value: unknown): value is StoredTasks {
  if (typeof value !== 'object' || value === null) return false;
  const data = value as Record<string, unknown>;

  return (
    data.version === 1 &&
    Array.isArray(data.tasks) &&
    data.tasks.every(isTask) &&
    // Повторяющиеся ID сделали бы адресное переключение и удаление неоднозначными.
    new Set(data.tasks.map((task) => task.id)).size === data.tasks.length
  );
}

/** Читает список без изменения исходной записи; ошибку восстановления возвращает интерфейсу. */
export function loadTasks(): LoadResult {
  try {
    const raw = window.localStorage.getItem(TASKS_STORAGE_KEY);
    if (raw === null) return { tasks: [], error: null };

    const data: unknown = JSON.parse(raw);
    if (!isStoredTasks(data)) throw new Error('Invalid tasks data');

    return { tasks: data.tasks, error: null };
  } catch {
    return {
      tasks: [],
      error: 'Не удалось загрузить сохранённые задачи. После изменения списка будут сохранены новые данные.',
    };
  }
}
