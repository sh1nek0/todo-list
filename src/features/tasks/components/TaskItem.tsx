import { useId } from 'react';
import { Icon } from '../../../shared/ui/Icon';
import type { Task } from '../model/task';

interface TaskItemProps {
  task: Task;
  onToggle: (id: Task['id']) => void;
  onRemove: (id: Task['id']) => void;
}

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
});

/** Строка задачи сообщает действия по ID; completed включает зачёркивание через CSS. */
export function TaskItem({ task, onToggle, onRemove }: TaskItemProps) {
  // Связываем название с нативным чекбоксом: нажатие на текст тоже переключает статус.
  const checkboxId = useId();

  return (
    <li className={`task-item${task.completed ? ' is-completed' : ''}`}>
      <div className="task-check">
        <input
          id={checkboxId}
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
        />
        <span className="checkbox-visual"><Icon name="check" /></span>
      </div>
      <div className="task-content">
        <label className="task-title" htmlFor={checkboxId}>{task.title}</label>
        <span className="task-meta">
          {task.completed ? 'Выполнено' : 'В работе'} · добавлено{' '}
          <time dateTime={task.createdAt}>{dateFormatter.format(new Date(task.createdAt))}</time>
        </span>
      </div>
      <button
        className="button-icon delete-task"
        type="button"
        aria-label={`Удалить задачу «${task.title}»`}
        title="Удалить задачу"
        onClick={() => onRemove(task.id)}
      >
        <Icon name="trash" />
      </button>
    </li>
  );
}
