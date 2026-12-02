import { useEffect, useReducer, useRef, useState } from 'react';
import { loadTasks, saveTasks } from '../lib/taskStorage';
import { isValidTaskTitle, normalizeTaskTitle, type Task } from './task';
import { tasksReducer } from './tasksReducer';

/** Владеет списком и командами; синхронизирует состояние React с локальным хранилищем. */
export function useTasks() {
  // Хранилище читается при инициализации хука, а не при каждом обновлении интерфейса.
  const [initial] = useState(loadTasks);
  const [tasks, dispatch] = useReducer(tasksReducer, initial.tasks);
  const [storageError, setStorageError] = useState(initial.error);
  const lastSavedTasks = useRef(tasks);

  useEffect(() => {
    // Пропускаем начальный эффект и его повтор в StrictMode, чтобы открытие приложения
    // не затирало существующие или повреждённые данные пустым списком.
    if (lastSavedTasks.current === tasks) return;

    try {
      saveTasks(tasks);
      lastSavedTasks.current = tasks;
      setStorageError(null);
    } catch {
      // Список остаётся доступен в памяти; следующее изменение повторит попытку записи.
      setStorageError(
        'Не удалось сохранить задачи. Они доступны в этой вкладке, но могут пропасть после обновления страницы.',
      );
    }
  }, [tasks]);

  function addTask(value: string): boolean {
    const title = normalizeTaskTitle(value);
    if (!isValidTaskTitle(title)) return false;

    // Генерация ID и времени вынесена из reducer, чтобы его переходы оставались чистыми.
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
