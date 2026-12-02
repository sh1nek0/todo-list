import { tasksReducer, type TaskAction } from '../../tasks/model/tasksReducer';
import { constrainBounds, type BoardList, type Bounds } from './board';

export type BoardAction =
  | { type: 'list-added'; list: BoardList }
  | { type: 'list-removed'; id: string }
  | { type: 'list-renamed'; id: string; title: string }
  | { type: 'bounds-changed'; id: string; bounds: Bounds }
  | { type: 'list-raised'; id: string }
  | { type: 'task-changed'; id: string; action: TaskAction };

/** Чистая модель полотна; задачи по-прежнему обрабатывает отдельный tasksReducer. */
export function boardReducer(lists: BoardList[], action: BoardAction): BoardList[] {
  switch (action.type) {
    case 'list-added': return [...lists, action.list];
    case 'list-removed': return lists.filter((list) => list.id !== action.id);
    case 'list-renamed': return lists.map((list) => list.id === action.id ? { ...list, title: action.title } : list);
    case 'bounds-changed': return lists.map((list) => list.id === action.id ? { ...list, ...constrainBounds(action.bounds) } : list);
    case 'task-changed': return lists.map((list) => list.id === action.id ? { ...list, tasks: tasksReducer(list.tasks, action.action) } : list);
    case 'list-raised': {
      const selected = lists.find((list) => list.id === action.id);
      if (!selected || selected.zIndex === Math.max(...lists.map((list) => list.zIndex))) return lists;
      const ordered = [...lists].sort((a, b) => a.zIndex - b.zIndex).filter((list) => list.id !== action.id);
      ordered.push(selected);
      const layers = new Map(ordered.map((list, index) => [list.id, index + 1]));
      // DOM-порядок остаётся стабильным: поднятие окна не прерывает фокус и pointer capture.
      return lists.map((list) => ({ ...list, zIndex: layers.get(list.id)! }));
    }
  }
}
