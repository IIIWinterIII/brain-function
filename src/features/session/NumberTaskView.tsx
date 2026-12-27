import { useRef, useState } from 'react';
import { Check, Delete } from 'lucide-react';
import { checkNumber } from '@/core/check';
import { parseNumber } from '@/core/math';
import type { NumberTask } from '@/core/types';
import { Button } from '@/components/ui';
import { cx } from '@/components/format';
import type { TaskProps } from './types';
import css from './task.module.scss';

const MAX_LENGTH = 9;

export function NumberTaskView({ task, locked, onAnswer }: TaskProps<NumberTask>) {
  const [value, setValue] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const ready = parseNumber(value) !== null;
  const type = (key: string) => setValue((v) => (v + key).slice(0, MAX_LENGTH));
  const submit = () => {
    if (ready && !locked) onAnswer(checkNumber(task.answer, value), value);
  };
  // Короткий пример показываем крупно, задачу словами — обычным текстом
  const isExpression = !/[а-яё]{3,}/i.test(task.prompt) && task.prompt.length < 40;

  return (
    <form
      className={css.task}
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      {task.column ? (
        <div className={css.column} role="img" aria-label={task.prompt}>
          <i>{task.column.op}</i>
          <span>{task.column.top}</span>
          <span>{task.column.bottom}</span>
        </div>
      ) : (
        <p className={isExpression ? cx(css.big, task.prompt.length > 11 && css.bigLong) : css.prompt}>
          {task.prompt}
        </p>
      )}
      <label className={css.answer}>
        <span aria-hidden>=</span>
        <input
          ref={input}
          aria-label="Ваш ответ"
          // Своя клавиатура удобнее и не перекрывает задание; физическая тоже работает
          inputMode="none"
          autoComplete="off"
          autoFocus
          value={value}
          readOnly={locked}
          onChange={(e) => setValue(e.target.value.replace(/[^\d/,.]/g, '').slice(0, MAX_LENGTH))}
        />
        {task.unit && <span>{task.unit}</span>}
      </label>
      {!locked && (
        <>
          {/* Нажатие не забирает фокус у поля, чтобы можно было печатать и с клавиатуры */}
          <div className={css.pad} onPointerDown={(e) => e.preventDefault()}>
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((key) => (
              <button key={key} type="button" onClick={() => type(key)}>
                {key}
              </button>
            ))}
            <button type="button" aria-label="Стереть" onClick={() => setValue((v) => v.slice(0, -1))}>
              <Delete size={24} aria-hidden />
            </button>
            <button type="button" onClick={() => type('0')}>
              0
            </button>
            {task.fraction ? (
              <button type="button" aria-label="Дробная черта" onClick={() => type('/')}>
                /
              </button>
            ) : (
              <button type="submit" aria-label="Проверить ответ" disabled={!ready}>
                <Check size={24} aria-hidden />
              </button>
            )}
          </div>
          <Button type="submit" wide disabled={!ready}>
            Проверить
          </Button>
        </>
      )}
    </form>
  );
}
