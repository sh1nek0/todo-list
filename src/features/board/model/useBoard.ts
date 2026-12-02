import { useEffect, useReducer, useRef, useState } from 'react';
import { isValidTaskTitle, normalizeTaskTitle, type Task } from '../../tasks/model/task';
import { loadBoard, saveBoard } from '../lib/boardStorage';
import { constrainBounds, MAX_LIST_TITLE, type BoardList, type Bounds } from './board';
import { boardReducer } from './boardReducer';

/** Единственный источник данных всех окон; фильтры, черновики и выбранное окно остаются локальным UI. */
export function useBoard() {
  const [initial] = useState(loadBoard);
  const [lists, dispatch] = useReducer(boardReducer, initial.lists);
  const [storageError, setStorageError] = useState(initial.error);
  const [activeId, setActiveId] = useState<string | null>([...initial.lists].sort((a, b) => b.zIndex - a.zIndex)[0]?.id ?? null);
  const lastSaved = useRef(lists);

  useEffect(() => {
    // Включая StrictMode: открытие не перезаписывает повреждённые или ещё не перенесённые данные.
    if (lastSaved.current === lists) return;
    try {
      saveBoard(lists);
      lastSaved.current = lists;
      setStorageError(null);
    } catch {
      setStorageError('Не удалось сохранить задачи и расположение списков. Они доступны в этой вкладке, но могут пропасть после обновления страницы.');
    }
  }, [lists]);

  function selectList(id: string) {
    setActiveId(id);
    dispatch({ type: 'list-raised', id });
  }

  function addList(bounds: Bounds) {
    const id = crypto.randomUUID();
    let number = lists.length + 1;
    while (lists.some((list) => list.title === `Список ${number}`)) number++;
    const list: BoardList = {
      ...constrainBounds(bounds), id, title: `Список ${number}`, tasks: [],
      zIndex: Math.max(0, ...lists.map((item) => item.zIndex)) + 1,
    };
    dispatch({ type: 'list-added', list });
    setActiveId(id);
    return id;
  }

  function removeList(id: string) {
    dispatch({ type: 'list-removed', id });
    if (activeId === id) setActiveId([...lists].filter((list) => list.id !== id).sort((a, b) => b.zIndex - a.zIndex)[0]?.id ?? null);
  }

  function renameList(id: string, value: string) {
    const title = value.trim().slice(0, MAX_LIST_TITLE);
    if (title) dispatch({ type: 'list-renamed', id, title });
  }

  function updateBounds(id: string, bounds: Bounds) {
    dispatch({ type: 'bounds-changed', id, bounds });
  }

  function addTask(id: string, value: string) {
    const title = normalizeTaskTitle(value);
    if (!isValidTaskTitle(title)) return false;
    const task: Task = { id: crypto.randomUUID(), title, completed: false, createdAt: new Date().toISOString() };
    dispatch({ type: 'task-changed', id, action: { type: 'added', task } });
    return true;
  }

  function toggleTask(id: string, taskId: string) {
    dispatch({ type: 'task-changed', id, action: { type: 'toggled', id: taskId } });
  }

  function removeTask(id: string, taskId: string) {
    dispatch({ type: 'task-changed', id, action: { type: 'removed', id: taskId } });
  }

  return { lists, activeId, storageError, selectList, addList, removeList, renameList, updateBounds, addTask, toggleTask, removeTask };
}
