import { useState } from 'react';
import { Plus } from 'lucide-react';
import { checkFluency, checkOpen, mentions, normalizeWord, validWords } from '@/core/check';
import { plural } from '@/core/math';
import type { FluencyTask, OpenTask } from '@/core/types';
import { Button, Card } from '@/components/ui';
import { cx } from '@/components/format';
import { Countdown } from './Countdown';
import type { TaskProps } from './types';
import css from './task.module.scss';

const wordsText = (n: number) => `${n} ${plural(n, 'слово', 'слова', 'слов')}`;

export function FluencyTaskView({ task, running, timer, locked, onReady, onAnswer }: TaskProps<FluencyTask>) {
  const [started, setStarted] = useState(false);
  const [words, setWords] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const withDraft = () => {
    // Можно вводить и по одному слову, и сразу несколько через пробел или запятую
    const fresh = draft.split(/[\s,;.]+/).filter(Boolean);
    return [...words, ...fresh].filter((w, i, all) => all.findIndex((x) => normalizeWord(x) === normalizeWord(w)) === i);
  };
  const done = () => {
    const all = withDraft();
    setWords(all);
    setDraft('');
    onAnswer(checkFluency(task, all), wordsText(validWords(task, all).length));
  };
  const valid = validWords(task, words);

  if (!started) {
    return (
      <div className={css.task}>
        <p className={css.prompt}>{task.prompt}</p>
        <p>
          Запишите как можно больше слов. Ориентир — {task.target}.{' '}
          {timer ? `Время: ${task.limitMs / 1000} секунд.` : 'Время не ограничено.'} Одно слово — одна строка, порядок не важен.
        </p>
        <Button
          wide
          onClick={() => {
            setStarted(true);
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
      {!locked && (
        <>
          {timer && <Countdown ms={task.limitMs} running={running} onDone={done} />}
          <form
            className={css.wordForm}
            onSubmit={(e) => {
              e.preventDefault();
              setWords(withDraft());
              setDraft('');
            }}
          >
            <input aria-label="Слово" autoFocus autoComplete="off" autoCapitalize="none" value={draft} placeholder="Введите слово" onChange={(e) => setDraft(e.target.value)} />
            <Button type="submit" variant="secondary" aria-label="Добавить слово" disabled={!draft.trim()}>
              <Plus size={22} aria-hidden />
            </Button>
          </form>
        </>
      )}
      <p className={css.note} aria-live="polite">
        {locked && valid.length < words.length
          ? `Засчитано ${wordsText(valid.length)}. Зачёркнутые не подходят по букве.`
          : `${wordsText(valid.length)}, ориентир — ${task.target}`}
      </p>
      <ul className={css.words}>
        {words.map((w) => (
          <li key={w}>
            <button
              type="button"
              disabled={locked}
              aria-label={locked ? undefined : `${w}, убрать`}
              className={cx(css.word, !valid.includes(normalizeWord(w)) && css.cellExtra)}
              onClick={() => setWords(words.filter((x) => x !== w))}
            >
              {w}
            </button>
          </li>
        ))}
      </ul>
      {!locked && (
        <Button wide disabled={!words.length && !draft.trim()} onClick={done}>
          Готово
        </Button>
      )}
    </div>
  );
}

/** Ответ вслух или письменно, затем честная самопроверка по пунктам. */
export function OpenTaskView({ task, locked, onAnswer }: TaskProps<OpenTask>) {
  const [stage, setStage] = useState<'answer' | 'check'>('answer');
  const [text, setText] = useState('');
  const [done, setDone] = useState<number[]>([]);
  const said = !!task.forbidden && mentions(text, task.forbidden);
  return (
    <div className={css.task}>
      <p className={css.prompt}>{task.prompt}</p>
      {task.body && <article className={css.text}>{task.body}</article>}
      {stage === 'answer' ? (
        <>
          <textarea
            className={css.area}
            aria-label="Ваш ответ"
            placeholder="Скажите вслух или запишите здесь"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {said && <p className={css.warn}>В тексте есть само слово «{task.forbidden}». Попробуйте обойтись без него.</p>}
          <p className={css.note}>Ответ никуда не отправляется и не сохраняется.</p>
          <Button wide onClick={() => setStage('check')}>
            Ответ готов
          </Button>
        </>
      ) : (
        <Card className={css.retell}>
          {text.trim() && <p>{text}</p>}
          <p className={css.note}>Для сравнения</p>
          <p>{task.sample}</p>
          <p className={css.note}>Что получилось? Отметьте честно, это только для вас.</p>
          <div>
            {task.criteria.map((c, i) => (
              <label key={c}>
                <input
                  type="checkbox"
                  disabled={locked}
                  checked={done.includes(i)}
                  onChange={() => setDone(done.includes(i) ? done.filter((x) => x !== i) : [...done, i])}
                />
                <span>{c}</span>
              </label>
            ))}
          </div>
          {!locked && (
            <Button wide onClick={() => onAnswer(checkOpen(done.length, task.criteria.length))}>
              Записать
            </Button>
          )}
        </Card>
      )}
    </div>
  );
}
