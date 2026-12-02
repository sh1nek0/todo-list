import { Icon } from '../../shared/ui/Icon';
import { useTheme } from './model/useTheme';

/** Название кнопки описывает следующее действие и доступно без визуальной иконки. */
export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const label = theme === 'light' ? 'Включить тёмную тему' : 'Включить светлую тему';

  return (
    <button className="button-icon theme-toggle" type="button" onClick={toggleTheme} aria-label={label} title={label}>
      <Icon name={theme === 'light' ? 'moon' : 'sun'} />
    </button>
  );
}
