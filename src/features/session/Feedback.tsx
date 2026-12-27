import { useEffect, useRef, useState } from 'react';
import { Check, Lightbulb } from 'lucide-react';
import type { LevelChange } from '@/core/adaptive';
import { findExercise } from '@/core/catalog';
import type { Mark } from '@/core/check';
import { factTask, factsOf, parseFact } from '@/core/srs';
import { LEVEL_NAMES, type Level, type Task } from '@/core/types';
import { Button, Steps } from '@/components/ui';
import { cx } from '@/components/format';
import { SpeakButton } from '@/components/SpeakButton';
import css from './session.module.scss';

export interface Answered {
  mark: Mark;
  given?: string;
  change: LevelChange;
  /** Повтор того же задания: в статистику не идёт. */
  practice: boolean;
}

/** Разобранная похожая задача: новая того же вида, а где это не имеет смысла — готовый пример. */
function similarTo(task: Task): { question: string; solution: string[] } | null {
  if (task.kind === 'number' && task.fact) {
    const near = factsOf([parseFact(task.fact)[1]]).filter((k) => k !== task.fact);
    const other = factTask(Math.random, near[Math.floor(Math.random() * near.length)]);
    return { question: `${other.prompt} = ${other.answer}`, solution: other.steps };
  }
  const exercise = findExercise(task.exerciseId);
  if (!exercise) return null;
  if (task.kind === 'number' || (task.kind === 'choice' && !task.figure && !task.row)) {
    for (let i = 0; i < 10; i++) {
      const other = exercise.generate(Math.random, task.level);
      if (other.prompt === task.prompt) continue;
      if (other.kind === 'number') return { question: other.prompt, solution: [...other.steps, `Ответ: ${other.answer}.`] };
      if (other.kind === 'choice') {
        return { question: other.prompt, solution: [...other.steps, `Ответ: ${other.options[other.correct].label}.`] };
      }
    }
  }
  return exercise.example;
}

const changeText = (change: LevelChange, level: Level): string | null => {
  if (change === 'up') return `Получается стабильно. Дальше — уровень «${LEVEL_NAMES[(level + 1) as Level]}».`;
  if (change === 'passed') return `Уровень «${LEVEL_NAMES[level]}» пройден.`;
  if (change === 'down') return `Вернёмся на уровень «${LEVEL_NAMES[(level - 1) as Level]}», чтобы закрепить основу.`;
  return null;
};

function rightAnswer(task: Task): string | null {
  if (task.kind === 'number') return task.answer + (task.unit ? ` ${task.unit}` : '');
  if (task.kind === 'choice') return task.options[task.correct].label;
  if (task.kind === 'recall') return task.answer.join(' ');
  if (task.kind === 'write') return task.answer;
  if (task.kind === 'order') return task.answers[0];
  return null;
}

export function Feedback({
  task,
  answered,
  onNext,
  onRetry,
}: {
  task: Task;
  answered: Answered;
  onNext: () => void;
  onRetry: () => void;
}) {
  const { mark, given, change, practice } = answered;
  const [similar, setSimilar] = useState<ReturnType<typeof similarTo>>(null);
  const section = useRef<HTMLElement>(null);
  const short = task.kind !== 'text' && task.kind !== 'open' && rightAnswer(task) !== null;
  // У курса английского нет «похожего примера»: слово или правило вернётся в конце урока
  const hasSimilar = !!findExercise(task.exerciseId) || (task.kind === 'number' && !!task.fact);
  const spoken = task.exerciseId === 'english' ? (task.kind === 'choice' ? task.word : rightAnswer(task)) : null;
  useEffect(() => {
    // Фокус на «Дальше», чтобы продолжать клавишей Enter, но без рывка вниз мимо разбора
    section.current?.querySelector<HTMLElement>('[data-next]')?.focus({ preventScroll: true });
    if (short) section.current?.scrollIntoView({ block: 'nearest' });
  }, [short]);
  const perfect = mark.score > 0.999;
  const title = perfect
    ? 'Верно'
    : mark.correct
      ? `Хорошо, ${Math.round(mark.score * 100)}%`
      : mark.score > 0
        ? `Получилось на ${Math.round(mark.score * 100)}%, разберём`
        : 'Разберём решение';
  const level = changeText(change, task.level);
  const right = rightAnswer(task);

  return (
    <section ref={section} className={cx(css.feedback, mark.correct && css.good)} aria-live="polite">
      <h2>
        {mark.correct ? <Check size={22} aria-hidden /> : <Lightbulb size={22} aria-hidden />}
        {title}
        {spoken && <SpeakButton text={spoken} />}
      </h2>
      {!perfect && (
        <>
          {given && right && (
            <dl className={css.answers}>
              <div>
                <dt>Ваш ответ</dt>
                <dd>{given}</dd>
              </div>
              <div>
                <dt>Правильный</dt>
                <dd>{right}</dd>
              </div>
            </dl>
          )}
          <Steps items={task.steps} />
        </>
      )}
      {level && <p>{level}</p>}
      {practice && <p className={css.note}>Это был повтор, в статистику он не идёт.</p>}
      {similar && (
        <div className={css.similar}>
          <h3>{similar.question}</h3>
          <Steps items={similar.solution} />
        </div>
      )}
      <div className={css.actions}>
        <Button wide data-next onClick={onNext}>
          Дальше
        </Button>
        {!perfect && (
          <div>
            <Button variant="secondary" className={css.plain} onClick={onRetry}>
              Решить снова
            </Button>
            {hasSimilar && (
              <Button variant="secondary" className={css.plain} onClick={() => setSimilar(similarTo(task))}>
                Похожий пример
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
