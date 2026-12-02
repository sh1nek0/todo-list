import { useState } from 'react';
import { Icon } from '../../shared/ui/Icon';
import { TaskComposer } from './components/TaskComposer';
import { TaskFilters } from './components/TaskFilters';
import { TaskList } from './components/TaskList';
import { TaskProgress } from './components/TaskProgress';
import type { TaskFilter } from './model/task';
import { useTasks } from './model/useTasks';

/** Контейнер функциональности: связывает модель с компонентами и хранит выбранный фильтр. */
export function TasksPanel() {
  const { tasks, storageError, addTask, toggleTask, removeTask } = useTasks();
  const [filter, setFilter] = useState<TaskFilter>('all');
  // Производные значения вычисляются из одного списка, чтобы счётчики не расходились с ним.
  const completed = tasks.filter((task) => task.completed).length;
  const counts = { all: tasks.length, active: tasks.length - completed, completed };
  const visibleTasks = tasks.filter((task) =>
    filter === 'all' || (filter === 'completed' ? task.completed : !task.completed),
  );

  function handleAdd(title: string) {
    const added = addTask(title);
    // Новая невыполненная задача должна сразу быть видна даже из фильтра выполненных.
    if (added && filter === 'completed') setFilter('all');
    return added;
  }

  return (
    <div className="workspace">
      <section className="tasks-card" aria-label="Управление задачами">
        <TaskComposer onAdd={handleAdd} />
        {storageError && (
          <div className="storage-error" role="alert"><Icon name="alert" /><p>{storageError}</p></div>
        )}
        <div className="list-toolbar">
          <TaskFilters value={filter} counts={counts} onChange={setFilter} />
          <span className="list-order">Сначала новые</span>
        </div>
        <TaskList tasks={visibleTasks} filter={filter} total={tasks.length} onToggle={toggleTask} onRemove={removeTask} />
        <div className="list-footer">
          <span className={storageError ? 'storage-status has-error' : 'storage-status'}>
            <Icon name={storageError ? 'alert' : 'shield'} />
            {storageError ? 'Есть проблема с сохранением' : 'Задачи сохраняются в этом браузере'}
          </span>
          <span className="sr-only" role="status" aria-live="polite">
            Всего задач: {tasks.length}. Выполнено: {completed}.
          </span>
        </div>
      </section>
      <TaskProgress total={tasks.length} completed={completed} />
    </div>
  );
}
