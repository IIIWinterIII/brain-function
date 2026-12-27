import { useState } from 'react';
import { checkSeries } from '@/core/check';
import { QUESTION_TYPE_NAMES, type TextTask } from '@/core/types';
import { Button, Card } from '@/components/ui';
import { cx } from '@/components/format';
import { SpeakButton } from '@/components/SpeakButton';
import type { TaskProps } from './types';
import css from './task.module.scss';

const TextBody = ({ task }: { task: TextTask }) => (
  <article className={cx(css.text, task.english && css.english)} lang={task.english ? 'en' : undefined}>
    {task.english && <SpeakButton text={task.paragraphs.join(' ')} />}
    {task.paragraphs.map((p, i) => (
      <p key={i}>{p}</p>
    ))}
  </article>
);

/** Пересказ своими словами. Проверяет себя сам пользователь — по опорным пунктам, без оценки. */
function Retell({ points }: { points: string[] }) {
  const [stage, setStage] = useState<'offer' | 'write' | 'compare'>('offer');
  const [text, setText] = useState('');
  if (stage === 'offer') {
    return (
      <Card className={css.retell}>
        <h2>Попробуйте пересказать</h2>
        <p className={css.note}>Две-три фразы своими словами. Это тренирует память и речь, в статистику не идёт.</p>
        <Button variant="secondary" onClick={() => setStage('write')}>
          Пересказать
        </Button>
      </Card>
    );
  }
  return (
    <Card className={css.retell}>
      <h2>Пересказ</h2>
      <textarea
        aria-label="Ваш пересказ"
        placeholder="О чём был текст? Что произошло сначала, что потом?"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {stage === 'write' ? (
        <Button variant="secondary" onClick={() => setStage('compare')}>
          Сравнить с главным
        </Button>
      ) : (
        <div>
          <p className={css.note}>Отметьте то, что вы упомянули. Остальное можно дописать.</p>
          {points.map((p) => (
            <label key={p}>
              <input type="checkbox" />
              <span>{p}</span>
            </label>
          ))}
        </div>
      )}
    </Card>
  );
}

export function TextTaskView({ task, locked, onReady, onAnswer }: TaskProps<TextTask>) {
  const [reading, setReading] = useState(!task.recall);
  const [chosen, setChosen] = useState<number[]>([]);

  if (locked) {
    return (
      <div className={css.task}>
        <h2>{task.keyPoints ? task.prompt : 'Разбор'}</h2>
        <ol className={css.review}>
          {task.questions.map((q, i) => {
            const right = chosen[i] === q.correct;
            return (
              <li key={i}>
                <h3>{q.question}</h3>
                <p className={cx(css.option, right ? css.optionRight : css.optionWrong)}>
                  {right ? 'Верно: ' : 'Правильный ответ: '}
                  {q.options[q.correct]}
                </p>
                {!right && <p className={css.note}>Вы ответили: {q.options[chosen[i]]}</p>}
                <p className={css.note}>{q.explanation}</p>
              </li>
            );
          })}
        </ol>
        {task.keyPoints && !task.recall && <Retell points={task.keyPoints} />}
        <details>
          <summary>Перечитать текст</summary>
          <TextBody task={task} />
        </details>
      </div>
    );
  }
  if (reading) {
    return (
      <div className={css.task}>
        {task.keyPoints ? <h2>{task.prompt}</h2> : <p className={css.prompt}>{task.prompt}</p>}
        <TextBody task={task} />
        <p className={css.note}>Читайте в своём темпе. Во время вопросов текст будет скрыт.</p>
        <Button
          wide
          onClick={() => {
            setReading(false);
            onReady();
            window.scrollTo({ top: 0 });
          }}
        >
          Прочитано, к вопросам
        </Button>
      </div>
    );
  }
  const question = task.questions[chosen.length];
  if (!question) return null;
  const choose = (i: number) => {
    const next = [...chosen, i];
    setChosen(next);
    window.scrollTo({ top: 0 });
    if (next.length === task.questions.length) {
      onAnswer(checkSeries(task.questions.map((q, n) => q.correct === next[n])));
    }
  };
  return (
    <div className={css.task}>
      {task.recall && <h2>Вы недавно читали: «{task.prompt}»</h2>}
      <p className={css.note}>
        Вопрос {chosen.length + 1} из {task.questions.length}
        {task.keyPoints && `. ${QUESTION_TYPE_NAMES[question.type]}`}
      </p>
      <p className={css.prompt} aria-live="polite">
        {question.question}
      </p>
      <div className={css.options}>
        {question.options.map((o, i) => (
          <button key={o} type="button" className={css.option} onClick={() => choose(i)}>
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}
