import { useState } from 'react';
import { checkChoice } from '@/core/check';
import type { ChoiceTask, Figure } from '@/core/types';
import { cx } from '@/components/format';
import { SpeakButton } from '@/components/SpeakButton';
import type { TaskProps } from './types';
import css from './task.module.scss';

export function FigureView({ figure, main }: { figure: Figure; main?: boolean }) {
  const filled = figure.cells.flatMap((on, i) =>
    on ? [`ряд ${Math.floor(i / figure.cols) + 1} место ${(i % figure.cols) + 1}`] : [],
  );
  return (
    <span
      className={cx(css.figure, main && css.figureMain)}
      style={{ gridTemplateColumns: `repeat(${figure.cols}, auto)` }}
      role="img"
      aria-label={`Закрашены клетки: ${filled.join(', ')}`}
    >
      {figure.cells.map((on, i) => (
        <i key={i} className={on ? css.on : undefined} />
      ))}
    </span>
  );
}

export function ChoiceTaskView({ task, locked, onAnswer }: TaskProps<ChoiceTask>) {
  const [chosen, setChosen] = useState<number | null>(null);
  const choose = (index: number) => {
    setChosen(index);
    onAnswer(checkChoice(task.correct, index), task.options[index].label);
  };
  const short = task.options.every((o) => o.figure || o.label.length <= 12);
  return (
    <div className={css.task}>
      {/* Длинное условие — по одной подсказке в строке: так с ним проще работать */}
      <div className={cx(css.prompt, task.speak && css.withSpeak)}>
        {(task.prompt.length > 90 ? task.prompt.split(/(?<=\.) /) : [task.prompt]).map((line) => (
          <p key={line}>{line}</p>
        ))}
        {task.speak && <SpeakButton text={task.speak} />}
      </div>
      {task.row && <div className={cx(css.shapes, task.row.length > 8 && css.shapesLong)}>{task.row.map((s, i) => <span key={i}>{s}</span>)}</div>}
      {task.figure && <FigureView figure={task.figure} main />}
      <div className={cx(css.options, short && css.short, task.row && css.symbols)}>
        {task.options.map((option, i) => (
          <button
            key={option.label}
            type="button"
            disabled={locked}
            className={cx(
              css.option,
              option.figure && css.figureOption,
              locked && i === task.correct && css.optionRight,
              locked && i === chosen && i !== task.correct && css.optionWrong,
            )}
            onClick={() => choose(i)}
          >
            {option.figure && <FigureView figure={option.figure} />}
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
