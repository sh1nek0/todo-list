import type { TaskFilter } from '../model/task';

interface TaskFiltersProps {
  value: TaskFilter;
  counts: Record<TaskFilter, number>;
  onChange: (value: TaskFilter) => void;
}

const filters: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'В работе' },
  { value: 'completed', label: 'Готово' },
];

/** Управляемые фильтры: выбранное значение и счётчики приходят из TasksPanel. */
export function TaskFilters({ value, counts, onChange }: TaskFiltersProps) {
  return (
    <div className="task-filters" role="group" aria-label="Фильтр задач">
      {filters.map((filter) => (
        <button
          key={filter.value}
          type="button"
          aria-pressed={value === filter.value}
          onClick={() => onChange(filter.value)}
        >
          {filter.label}
          <span className="filter-count">{counts[filter.value]}</span>
        </button>
      ))}
    </div>
  );
}
