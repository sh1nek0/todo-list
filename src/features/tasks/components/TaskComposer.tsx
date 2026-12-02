import { useId, useRef, useState, type FormEvent } from 'react';
import { Icon } from '../../../shared/ui/Icon';
import { MAX_TASK_LENGTH } from '../model/task';

interface TaskComposerProps {
  onAdd: (title: string) => boolean;
}

/** Форма владеет только черновиком; создание и проверку задачи передаёт модели через onAdd. */
export function TaskComposer({ onAdd }: TaskComposerProps) {
  const [title, setTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const hintId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Очищаем поле и возвращаем фокус только после принятого моделью добавления.
    if (!onAdd(title)) return;
    setTitle('');
    inputRef.current?.focus();
  }

  return (
    <form className="task-composer" onSubmit={handleSubmit}>
      <label htmlFor={inputId}>Что нужно сделать?</label>
      <div className="composer-controls">
        <div className="task-input-wrap">
          <Icon name="plus" />
          <input
            ref={inputRef}
            id={inputId}
            name="task"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Например, прочитать новую книгу"
            maxLength={MAX_TASK_LENGTH}
            autoComplete="off"
            aria-describedby={hintId}
          />
        </div>
        <button className="button-primary" type="submit" disabled={!title.trim()}>
          <Icon name="plus" />
          Добавить
        </button>
      </div>
      <p className="input-hint" id={hintId}>
        Маленький шаг к большому результату. <span>Enter — добавить</span>
      </p>
    </form>
  );
}
