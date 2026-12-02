import { Icon } from '../../../shared/ui/Icon';

interface TaskProgressProps {
  total: number;
  completed: number;
}

/** Отображает статистику из props; при пустом списке процент равен нулю. */
export function TaskProgress({ total, completed }: TaskProgressProps) {
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <aside className="task-sidebar" aria-label="Прогресс выполнения">
      <section className="progress-card">
        <div className="card-heading">
          <span className="small-icon"><Icon name="sparkles" /></span>
          <h2>Каждый шаг считается</h2>
        </div>
        <div
          className="progress-ring"
          role="progressbar"
          aria-label="Выполнено задач"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percentage}
          aria-valuetext={`${completed} из ${total}`}
        >
          <svg viewBox="0 0 144 144" aria-hidden="true">
            <circle className="ring-track" cx="72" cy="72" r="62" />
            <circle className="ring-value" cx="72" cy="72" r="62" pathLength="100" strokeDasharray={`${percentage} 100`} />
          </svg>
          <div className="ring-label"><strong>{percentage}<span>%</span></strong><span>выполнено</span></div>
        </div>
        <p className="progress-caption">
          {total === 0 ? 'Ваш следующий шаг — первый' : completed === total ? 'Отличная работа!' : 'Вы движетесь вперёд'}
        </p>
        <div className="progress-stats">
          <div><strong>{total - completed}</strong><span><i className="stat-dot active-dot" />В работе</span></div>
          <div><strong>{completed}</strong><span><i className="stat-dot completed-dot" />Готово</span></div>
        </div>
      </section>
      <div className="gentle-note">
        <span className="note-mark" aria-hidden="true">“</span>
        <p>Не обязательно успеть всё.<br />Начните с одного важного дела.</p>
      </div>
    </aside>
  );
}
