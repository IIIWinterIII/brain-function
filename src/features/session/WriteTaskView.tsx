import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { checkWrite } from '@/core/check';
import type { WriteTask } from '@/core/types';
import { speak } from '@/store/voice';
import { Button } from '@/components/ui';
import type { TaskProps } from './types';
import css from './task.module.scss';

export function WriteTaskView({ task, locked, onAnswer }: TaskProps<WriteTask>) {
  const [value, setValue] = useState('');
  const [hint, setHint] = useState(false);
  const { speak: phrase } = task;
  useEffect(() => {
    if (phrase) speak(phrase);
  }, [phrase]);
  return (
    <form
      className={css.task}
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim() && !locked) onAnswer(checkWrite(task, value), value.trim());
      }}
    >
      <p className={css.prompt}>{task.prompt}</p>
      {phrase && (
        <div className={css.pair}>
          <Button variant="secondary" icon={Volume2} onClick={() => speak(phrase)}>
            Ещё раз
          </Button>
          <Button variant="secondary" onClick={() => speak(phrase, true)}>
            Медленно
          </Button>
        </div>
      )}
      <input
        className={css.write}
        aria-label="Ваш ответ"
        lang={task.lang}
        autoFocus
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        value={value}
        readOnly={locked}
        onChange={(e) => setValue(e.target.value)}
      />
      {!locked && (
        <>
          {hint && <p className={css.hint}>{task.hint}</p>}
          <Button type="submit" wide disabled={!value.trim()}>
            Проверить
          </Button>
          {task.hint && !hint && (
            <Button variant="quiet" onClick={() => setHint(true)}>
              Подсказать буквы
            </Button>
          )}
        </>
      )}
    </form>
  );
}
