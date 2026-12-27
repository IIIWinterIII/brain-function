import { useState } from 'react';
import { checkCells, checkSeries, checkStream } from '@/core/check';
import type { CellsTask, StreamTask, SwitchTask } from '@/core/types';
import { Button } from '@/components/ui';
import { cx } from '@/components/format';
import { Countdown } from './Countdown';
import type { TaskProps } from './types';
import css from './task.module.scss';

export function CellsTaskView({ task, locked, onAnswer }: TaskProps<CellsTask>) {
  const [marked, setMarked] = useState<ReadonlySet<number>>(new Set());
  const toggle = (i: number) => {
    const next = new Set(marked);
    if (!next.delete(i)) next.add(i);
    setMarked(next);
  };
  const columns = { gridTemplateColumns: `repeat(${task.cols}, 1fr)` };
  return (
    <div className={css.task}>
      <p className={css.prompt}>{task.prompt}</p>
      {task.reference && (
        <>
          <div className={cx(css.board, css.boardSmall)} style={columns} role="img" aria-label={`Образец: ${task.reference.join(' ')}`}>
            {task.reference.map((c, i) => (
              <span key={i} className={css.cell}>
                {c}
              </span>
            ))}
          </div>
          <p className={css.note}>Выше — образец. Отметьте изменённые клетки ниже.</p>
        </>
      )}
      <div className={css.board} style={columns}>
        {task.cells.map((c, i) => {
          const right = task.correct.includes(i);
          const on = marked.has(i);
          return (
            <button
              key={i}
              type="button"
              disabled={locked}
              aria-pressed={on}
              className={cx(
                css.cell,
                on && (!locked || right) && css.cellOn,
                locked && right && !on && css.cellMissed,
                locked && on && !right && css.cellExtra,
              )}
              onClick={() => toggle(i)}
            >
              {c}
            </button>
          );
        })}
      </div>
      {locked ? (
        <p className={css.legend}>
          <span className={css.legendOn}>найдено</span>
          <span className={css.legendMissed}>пропущено</span>
          <span>лишнее</span>
        </p>
      ) : (
        <Button wide disabled={!marked.size} onClick={() => onAnswer(checkCells(task, [...marked]))}>
          Готово, отмечено {marked.size}
        </Button>
      )}
    </div>
  );
}

export function StreamTaskView({ task, running, timer, locked, onReady, onAnswer }: TaskProps<StreamTask>) {
  const [index, setIndex] = useState(-1);
  const [pressed, setPressed] = useState<number[]>([]);
  // Без таймера поток идёт спокойнее: совсем убрать время здесь нельзя, в нём и состоит задание
  const step = timer ? task.stepMs : Math.round(task.stepMs * 1.5);

  if (locked) {
    const caught = task.targets.filter((t) => pressed.includes(t)).length;
    return (
      <div className={css.task}>
        <p className={css.prompt}>{task.prompt}</p>
        <p className={css.stage}>
          Замечено {caught} из {task.targets.length}, лишних нажатий: {pressed.length - caught}
        </p>
      </div>
    );
  }
  if (index < 0) {
    return (
      <div className={css.task}>
        <p className={css.prompt}>{task.prompt}</p>
        <div className={css.stage}>
          <p className={css.note}>
            Цифры будут сменять друг друга. Займёт около {Math.round((step * task.items.length) / 1000)} секунд.
          </p>
        </div>
        <Button
          wide
          onClick={() => {
            setIndex(0);
            onReady();
          }}
        >
          Начать
        </Button>
      </div>
    );
  }
  return (
    <div className={css.task}>
      <p className={css.prompt}>{task.prompt}</p>
      <div className={cx(css.stage, pressed.includes(index) && css.wordOn)}>
        <p
          key={index}
          className={cx(css.stageOne, css.flash)}
          style={{ ['--step' as string]: `${step}ms`, animationPlayState: running ? 'running' : 'paused' }}
          data-testid="stream-item"
        >
          {task.items[index]}
        </p>
        <Countdown
          key={`t${index}`}
          hidden
          ms={step}
          running={running}
          onDone={() =>
            index + 1 < task.items.length ? setIndex(index + 1) : onAnswer(checkStream(task, pressed))
          }
        />
      </div>
      <Button
        wide
        autoFocus
        className={css.streamButton}
        onClick={() => !pressed.includes(index) && setPressed([...pressed, index])}
      >
        Есть!
      </Button>
    </div>
  );
}

export function SwitchTaskView({ task, locked, onAnswer }: TaskProps<SwitchTask>) {
  const [answers, setAnswers] = useState<boolean[]>([]);
  const answer = (yes: boolean) => {
    const next = [...answers, yes === task.items[answers.length].yes];
    setAnswers(next);
    if (next.length === task.items.length) onAnswer(checkSeries(next));
  };
  if (locked || answers.length === task.items.length) {
    const wrong = task.items.filter((_, i) => !answers[i]);
    return (
      <div className={css.task}>
        <p className={css.prompt}>
          Верно {answers.filter(Boolean).length} из {task.items.length}
        </p>
        {wrong.length > 0 && (
          <ul className={css.review}>
            {wrong.map((item, i) => (
              <li key={i}>
                {item.rule} {item.value} — {item.yes ? 'да' : 'нет'}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }
  const item = task.items[answers.length];
  return (
    <div className={css.task}>
      <p className={css.prompt}>{task.prompt}</p>
      <div className={css.stage} aria-live="polite">
        <p className={css.rule}>{item.rule}</p>
        <p className={css.stageOne}>{item.value}</p>
        <p className={css.note}>
          {answers.length + 1} из {task.items.length}
        </p>
      </div>
      <div className={css.pair}>
        <Button variant="secondary" onClick={() => answer(false)}>
          Нет
        </Button>
        <Button variant="secondary" onClick={() => answer(true)}>
          Да
        </Button>
      </div>
    </div>
  );
}
