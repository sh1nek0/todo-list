interface TaskProgressProps { total: number; completed: number }

/** Компактный прогресс оставляет больше места задачам внутри окна любого размера. */
export function TaskProgress({ total, completed }: TaskProgressProps) {
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  return (
    <footer className="list-progress">
      <span>{completed} из {total} выполнено</span>
      <div className="progress-track" role="progressbar" aria-label="Выполнено задач" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage} aria-valuetext={`${completed} из ${total}`}>
        <span style={{ width: `${percentage}%` }} />
      </div>
      <strong>{percentage}%</strong>
    </footer>
  );
}
