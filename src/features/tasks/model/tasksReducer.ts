import type { Task } from './task';

type TaskAction =
  | { type: 'added'; task: Task }
  | { type: 'toggled'; id: Task['id'] }
  | { type: 'removed'; id: Task['id'] };

// Only state transitions belong here; IDs, dates and storage are handled outside.
export function tasksReducer(tasks: Task[], action: TaskAction): Task[] {
  switch (action.type) {
    case 'added':
      return [action.task, ...tasks];
    case 'toggled':
      return tasks.map((task) =>
        task.id === action.id ? { ...task, completed: !task.completed } : task,
      );
    case 'removed':
      return tasks.filter((task) => task.id !== action.id);
  }
}
