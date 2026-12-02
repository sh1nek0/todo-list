import { useEffect, useReducer, useRef, useState } from 'react';
import { loadTasks, saveTasks } from '../lib/taskStorage';
import { isValidTaskTitle, normalizeTaskTitle, type Task } from './task';
import { tasksReducer } from './tasksReducer';

export function useTasks() {
  const [initial] = useState(loadTasks);
  const [tasks, dispatch] = useReducer(tasksReducer, initial.tasks);
  const [storageError, setStorageError] = useState(initial.error);
  const lastSavedTasks = useRef(tasks);

  useEffect(() => {
    // Skip the initial render, including StrictMode's extra effect run.
    // In particular, never overwrite malformed stored data just by opening the app.
    if (lastSavedTasks.current === tasks) return;

    try {
      saveTasks(tasks);
      lastSavedTasks.current = tasks;
      setStorageError(null);
    } catch {
      setStorageError(
        'Не удалось сохранить задачи. Они доступны в этой вкладке, но могут пропасть после обновления страницы.',
      );
    }
  }, [tasks]);

  function addTask(value: string): boolean {
    const title = normalizeTaskTitle(value);
    if (!isValidTaskTitle(title)) return false;

    const task: Task = {
      id: crypto.randomUUID(),
      title,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'added', task });
    return true;
  }

  function toggleTask(id: Task['id']) {
    dispatch({ type: 'toggled', id });
  }

  function removeTask(id: Task['id']) {
    dispatch({ type: 'removed', id });
  }

  return { tasks, storageError, addTask, toggleTask, removeTask };
}
