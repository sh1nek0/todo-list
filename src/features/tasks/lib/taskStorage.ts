import { isValidTaskTitle, normalizeTaskTitle, type Task } from '../model/task';

// Версия в ключе и документе позволяет явно различать форматы сохранённых данных.
export const TASKS_STORAGE_KEY = 'tofo.tasks.v1';

interface StoredTasks {
  version: 1;
  tasks: Task[];
}

interface LoadResult {
  tasks: Task[];
  error: string | null;
}

// Данные браузерного хранилища проверяются во время выполнения: TypeScript не проверяет JSON.
function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false;
  const task = value as Record<string, unknown>;

  return (
    typeof task.id === 'string' &&
    task.id.trim().length > 0 &&
    typeof task.title === 'string' &&
    isValidTaskTitle(normalizeTaskTitle(task.title)) &&
    typeof task.completed === 'boolean' &&
    typeof task.createdAt === 'string' &&
    Number.isFinite(Date.parse(task.createdAt))
  );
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

/** Ошибки квоты и доступа передаются в useTasks, который показывает предупреждение пользователю. */
export function saveTasks(tasks: Task[]): void {
  const data: StoredTasks = { version: 1, tasks };
  window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(data));
}
