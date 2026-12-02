import { Icon } from '../../../shared/ui/Icon';
import type { Task, TaskFilter } from '../model/task';
import { TaskItem } from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  filter: TaskFilter;
  total: number;
  onToggle: (id: Task['id']) => void;
  onRemove: (id: Task['id']) => void;
}

// Пустой список при первом запуске и пустой результат фильтра требуют разных подсказок.
function EmptyState({ filter, total }: Pick<TaskListProps, 'filter' | 'total'>) {
  const title = total === 0
    ? 'У больших дел маленькое начало'
    : filter === 'active' ? 'Всё сделано. Можно выдохнуть!' : 'Ваши победы будут здесь';
  const description = total === 0
    ? 'Добавьте первую задачу — пусть важное будет перед глазами.'
    : filter === 'active'
      ? 'Все задачи выполнены. Самое время для небольшого перерыва.'
      : 'Отметьте выполненную задачу, и она появится в этом списке.';

  return (
    <div className="empty-state" role="status">
      <div className="empty-illustration" aria-hidden="true">
        <div className="illustration-orbit" />
        <div className="illustration-paper">
          <span><i /><b /></span>
          <span><i /><b /></span>
          <span><i /><b /></span>
        </div>
        <div className="illustration-check"><Icon name="check" /></div>
        <span className="illustration-spark">✦</span>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

/** Получает уже отфильтрованные задачи; отображение списка не меняет исходные данные. */
export function TaskList({ tasks, filter, total, onToggle, onRemove }: TaskListProps) {
  if (tasks.length === 0) return <EmptyState filter={filter} total={total} />;

  return (
    <ul className="task-list" aria-label="Список задач">
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onToggle={onToggle} onRemove={onRemove} />
      ))}
    </ul>
  );
}
