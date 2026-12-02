/** Два состояния задачи представлены boolean; id и createdAt — служебные поля. */
export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

// Фильтр управляет отображением и не добавляет задаче новых состояний.
export type TaskFilter = 'all' | 'active' | 'completed';

export const MAX_TASK_LENGTH = 180;

export function normalizeTaskTitle(title: string): string {
  return title.trim();
}

export function isValidTaskTitle(title: string): boolean {
  return title.length > 0 && title.length <= MAX_TASK_LENGTH;
}
