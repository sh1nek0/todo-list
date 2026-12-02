import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { applyTheme, readTheme } from './features/theme/model/theme';
import './app/styles.css';

// Применяем сохранённую тему до первого рендера, чтобы не показывать интерфейс в другой палитре.
applyTheme(readTheme());

// StrictMode помогает находить побочные эффекты; загрузка и сохранение учитывают его повторные вызовы.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
