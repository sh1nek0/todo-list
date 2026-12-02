import { TasksPanel } from '../features/tasks/TasksPanel';
import { ThemeToggle } from '../features/theme/ThemeToggle';
import { Icon } from '../shared/ui/Icon';

/** Каркас страницы. Состоянием задач и действиями пользователя владеет TasksPanel. */
export function App() {
  const today = new Date();
  const dateLabel = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(today);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">Перейти к задачам</a>
      <header className="site-header">
        <a className="brand" href="./" aria-label="Дело — главная">
          <span className="brand-icon"><Icon name="check" /></span>
          <span>дело<span className="brand-period">.</span></span>
        </a>
        <span className="header-caption">Порядок в делах. Лёгкость в голове.</span>
        <div className="header-actions">
          <span className="personal-badge"><Icon name="list" />Личное пространство</span>
          <ThemeToggle />
        </div>
      </header>
      <main id="main">
        <div className="page-heading">
          <div>
            <span className="eyebrow">ОДНО ДЕЛО ЗА ДРУГИМ</span>
            <h1>Мои задачи<span className="heading-period">.</span></h1>
            <p>Соберите важное в одном месте и двигайтесь в своём темпе.</p>
          </div>
          <time className="today" dateTime={today.toLocaleDateString('sv-SE')}>
            <Icon name="calendar" />{dateLabel}
          </time>
        </div>
        <TasksPanel />
      </main>
      <footer className="site-footer">
        <span>Меньше суеты, больше сделанного.</span>
        <span>Сделано для вашего спокойствия <Icon name="sparkles" /></span>
      </footer>
    </div>
  );
}
