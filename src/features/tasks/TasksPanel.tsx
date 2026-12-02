import { useState } from 'react';
import { TaskComposer } from './components/TaskComposer';
import { TaskFilters } from './components/TaskFilters';
import { TaskList } from './components/TaskList';
import { TaskProgress } from './components/TaskProgress';
import type { Task, TaskFilter } from './model/task';

interface TasksPanelProps {
  tasks: Task[];
  onAdd: (title: string) => boolean;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}

/** Один список не знает о соседних окнах; фильтр и черновик независимы для каждого экземпляра. */
export function TasksPanel({ tasks, onAdd, onToggle, onRemove }: TasksPanelProps) {
  const [filter, setFilter] = useState<TaskFilter>('all');
  const completed = tasks.filter((task) => task.completed).length;
  const counts = { all: tasks.length, active: tasks.length - completed, completed };
  const visibleTasks = tasks.filter((task) =>
    filter === 'all' || (filter === 'completed' ? task.completed : !task.completed),
  );

  function handleAdd(title: string) {
    const added = onAdd(title);
    if (added && filter === 'completed') setFilter('all');
    return added;
  }

  return (
    <div className="tasks-panel">
      <TaskComposer onAdd={handleAdd} />
      <div className="list-toolbar"><TaskFilters value={filter} counts={counts} onChange={setFilter} /></div>
      <div className="task-scroll-area">
        <TaskList tasks={visibleTasks} filter={filter} total={tasks.length} onToggle={onToggle} onRemove={onRemove} />
      </div>
      <TaskProgress total={tasks.length} completed={completed} />
      <span className="sr-only" role="status" aria-live="polite">Всего задач: {tasks.length}. Выполнено: {completed}.</span>
    </div>
  );
}
