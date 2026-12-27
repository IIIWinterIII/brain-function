import { useState } from 'react';
import { checkOrder } from '@/core/check';
import type { OrderTask } from '@/core/types';
import { Button } from '@/components/ui';
import { cx } from '@/components/format';
import type { TaskProps } from './types';
import css from './task.module.scss';

export function OrderTaskView({ task, locked, onAnswer }: TaskProps<OrderTask>) {
  /** Номера выбранных слов: одинаковых слов в предложении может быть два. */
  const [picked, setPicked] = useState<number[]>([]);
  const words = picked.map((i) => task.words[i]);
  return (
    <div className={css.task}>
      <p className={css.note}>Соберите предложение по-английски. Одно слово может оказаться лишним.</p>
      <p className={css.prompt}>{task.prompt}</p>
      <div className={css.line} role="group" aria-label="Ваше предложение" lang="en">
        {picked.map((i) => (
          <button
            key={i}
            type="button"
            disabled={locked}
            aria-label={`${task.words[i]}, убрать`}
            className={cx(css.word, css.wordOn)}
            onClick={() => setPicked(picked.filter((x) => x !== i))}
          >
            {task.words[i]}
          </button>
        ))}
      </div>
      {!locked && (
        <>
          <div className={css.words} role="group" aria-label="Слова" lang="en">
            {task.words.map((w, i) => (
              <button
                key={i}
                type="button"
                className={css.word}
                disabled={picked.includes(i)}
                style={picked.includes(i) ? { opacity: 0.3 } : undefined}
                onClick={() => setPicked([...picked, i])}
              >
                {w}
              </button>
            ))}
          </div>
          <Button wide disabled={!picked.length} onClick={() => onAnswer(checkOrder(task, words), words.join(' '))}>
            Проверить
          </Button>
        </>
      )}
    </div>
  );
}
