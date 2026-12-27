import { useState } from 'react';
import { Delete, Plus } from 'lucide-react';
import { checkPlaces, checkRecall, checkWords, normalizeWord } from '@/core/check';
import type { PlacesTask, RecallTask, WordsTask } from '@/core/types';
import { Button } from '@/components/ui';
import { cx } from '@/components/format';
import { Countdown } from './Countdown';
import type { TaskProps } from './types';
import css from './task.module.scss';

/** Экран «запомните»: сам закончится по времени или по кнопке. Без таймера — только по кнопке. */
function Memorize({
  ms,
  running,
  timer,
  onDone,
}: {
  ms: number;
  running: boolean;
  timer: boolean;
  onDone: () => void;
}) {
  return (
    <>
      {timer && (
        <div className={css.shapes} style={{ padding: 0 }}>
          <Countdown ms={ms} running={running} onDone={onDone} />
        </div>
      )}
      <Button wide variant={timer ? 'secondary' : 'primary'} onClick={onDone}>
        Запомнено, дальше
      </Button>
    </>
  );
}

export function RecallTaskView({ task, running, timer, locked, onReady, onAnswer }: TaskProps<RecallTask>) {
  const [phase, setPhase] = useState<'start' | 'show' | 'enter'>(
    task.mode === 'one-by-one' ? 'start' : 'show',
  );
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState<string[]>([]);
  const enter = () => {
    setPhase('enter');
    onReady();
  };

  if (phase === 'start') {
    return (
      <div className={css.task}>
        <p className={css.prompt}>{task.prompt}</p>
        <div className={css.stage}>
          <p className={css.note}>Знаков будет: {task.items.length}. Приготовьтесь.</p>
        </div>
        <Button wide onClick={() => setPhase('show')}>
          Показать
        </Button>
      </div>
    );
  }
  if (phase === 'show') {
    return (
      <div className={css.task}>
        <p className={css.prompt}>{task.prompt}</p>
        {task.mode === 'together' ? (
          <>
            <div className={css.stage}>
              <p className={css.stageItems}>{task.items.join(' ')}</p>
            </div>
            <Memorize ms={task.showMs} running={running} timer={timer} onDone={enter} />
          </>
        ) : (
          <div className={css.stage}>
            <p
              key={index}
              className={cx(css.stageOne, css.flash)}
              style={{
                ['--step' as string]: `${task.showMs}ms`,
                animationPlayState: running ? 'running' : 'paused',
              }}
            >
              {task.items[index]}
            </p>
            <Countdown
              key={index}
              hidden
              ms={task.showMs}
              running={running}
              onDone={() => (index + 1 < task.items.length ? setIndex(index + 1) : enter())}
            />
          </div>
        )}
      </div>
    );
  }
  const full = input.length === task.answer.length;
  return (
    <div className={css.task}>
      <p className={css.prompt}>{task.prompt}</p>
      <ol className={css.slots} aria-label="Ваш ответ">
        {task.answer.map((right, i) => (
          <li
            key={i}
            className={cx(
              !locked && i === input.length && css.slotNow,
              locked && (input[i] === right ? css.optionRight : css.optionWrong),
            )}
          >
            {input[i] ?? ''}
          </li>
        ))}
      </ol>
      {!locked && (
        <>
          <div className={cx(css.pad, task.pad.length > 9 ? css.padWide : undefined)}>
            {task.pad.map((key) => (
              <button key={key} type="button" disabled={full} onClick={() => setInput([...input, key])}>
                {key}
              </button>
            ))}
          </div>
          <Button variant="secondary" icon={Delete} disabled={!input.length} onClick={() => setInput(input.slice(0, -1))}>
            Стереть последний
          </Button>
          <Button wide disabled={!input.length} onClick={() => onAnswer(checkRecall(task, input), input.join(' '))}>
            Готово
          </Button>
        </>
      )}
    </div>
  );
}

const cellName = (cell: number, cols: number) => `ряд ${Math.floor(cell / cols) + 1}, место ${(cell % cols) + 1}`;

export function PlacesTaskView({ task, running, timer, locked, onReady, onAnswer }: TaskProps<PlacesTask>) {
  const [showing, setShowing] = useState(true);
  const [placed, setPlaced] = useState<number[]>([]);
  const symbolAt = (cell: number) =>
    showing || locked
      ? task.objects.find((o) => o.cell === cell)?.symbol
      : task.objects[placed.indexOf(cell)]?.symbol;
  const current = task.objects[placed.length];

  return (
    <div className={css.task}>
      <p className={css.prompt} aria-live="polite">
        {showing || locked ? task.prompt : current ? `Где лежала фигура ${current.symbol} ?` : 'Все фигуры расставлены'}
      </p>
      <div className={cx(css.board, css.boardPlaces)} style={{ gridTemplateColumns: `repeat(${task.cols}, 1fr)`, maxWidth: task.cols * 84 }}>
        {Array.from({ length: task.size }, (_, cell) => {
          const symbol = symbolAt(cell);
          const target = task.objects.findIndex((o) => o.cell === cell);
          return (
            <button
              key={cell}
              type="button"
              className={cx(
                css.cell,
                locked && target >= 0 && (placed[target] === cell ? css.optionRight : css.cellMissed),
              )}
              aria-label={`${cellName(cell, task.cols)}${symbol ? `: ${symbol}` : ''}`}
              disabled={showing || locked || !current || placed.includes(cell)}
              onClick={() => setPlaced([...placed, cell])}
            >
              {symbol}
            </button>
          );
        })}
      </div>
      {showing && (
        <Memorize
          ms={task.showMs}
          running={running}
          timer={timer}
          onDone={() => {
            setShowing(false);
            onReady();
          }}
        />
      )}
      {!showing && !locked && (
        <>
          <Button variant="secondary" icon={Delete} disabled={!placed.length} onClick={() => setPlaced(placed.slice(0, -1))}>
            Убрать последнюю
          </Button>
          <Button wide disabled={!!current} onClick={() => onAnswer(checkPlaces(task, placed))}>
            Готово
          </Button>
        </>
      )}
      {locked && <p className={css.note}>Показано, где фигуры лежали на самом деле.</p>}
    </div>
  );
}

export function WordsTaskView({ task, running, timer, locked, onReady, onAnswer }: TaskProps<WordsTask>) {
  const [phase, setPhase] = useState<'show' | 'wait' | 'enter'>('show');
  const [given, setGiven] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const has = (word: string) => given.some((g) => normalizeWord(g) === normalizeWord(word));
  const enter = () => {
    setPhase('enter');
    onReady();
  };
  const withDraft = () => (draft.trim() && !has(draft) ? [...given, draft.trim()] : given);

  if (phase === 'show') {
    return (
      <div className={css.task}>
        <p className={css.prompt}>{task.prompt}. Порядок не важен</p>
        <ul className={cx(css.stage, css.words)} style={{ display: 'flex', alignContent: 'center' }}>
          {task.words.map((w) => (
            <li key={w} className={css.word}>
              {w}
            </li>
          ))}
        </ul>
        <Memorize ms={task.showMs} running={running} timer={timer} onDone={() => setPhase('wait')} />
      </div>
    );
  }
  if (phase === 'wait') {
    return (
      <div className={css.task}>
        <p className={css.prompt}>Небольшая пауза</p>
        <div className={css.stage}>
          <p>Посчитайте про себя от двадцати до одного. Потом вспомним слова.</p>
          {timer && <Countdown ms={task.delayMs} running={running} onDone={enter} />}
        </div>
        <Button wide variant="secondary" onClick={enter}>
          Вспоминать сейчас
        </Button>
      </div>
    );
  }
  return (
    <div className={css.task}>
      <p className={css.prompt}>
        {task.pool ? `Отметьте слова, которые были в списке (${task.words.length})` : `Какие слова вы помните? Всего было ${task.words.length}`}
      </p>
      {task.pool ? (
        <div className={css.words}>
          {task.pool.map((w) => (
            <button
              key={w}
              type="button"
              disabled={locked}
              aria-pressed={has(w)}
              className={cx(css.word, has(w) && css.wordOn, locked && task.words.includes(w) && !has(w) && css.cellMissed, locked && has(w) && !task.words.includes(w) && css.cellExtra)}
              onClick={() => setGiven(has(w) ? given.filter((g) => g !== w) : [...given, w])}
            >
              {w}
            </button>
          ))}
        </div>
      ) : (
        <>
          {!locked && (
            <form
              className={css.wordForm}
              onSubmit={(e) => {
                e.preventDefault();
                setGiven(withDraft());
                setDraft('');
              }}
            >
              <input aria-label="Слово" autoFocus autoComplete="off" autoCapitalize="none" value={draft} placeholder="Введите слово" onChange={(e) => setDraft(e.target.value)} />
              <Button type="submit" variant="secondary" aria-label="Добавить слово" disabled={!draft.trim()}>
                <Plus size={22} aria-hidden />
              </Button>
            </form>
          )}
          <ul className={css.words}>
            {given.map((w) => {
              const right = task.words.some((x) => normalizeWord(x) === normalizeWord(w));
              return (
                <li key={w}>
                  <button
                    type="button"
                    disabled={locked}
                    aria-label={locked ? undefined : `${w}, убрать`}
                    className={cx(css.word, locked && (right ? css.wordOn : css.cellExtra))}
                    onClick={() => setGiven(given.filter((g) => g !== w))}
                  >
                    {w}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {!locked && (
        <Button
          wide
          disabled={!given.length && !draft.trim()}
          onClick={() => {
            const all = withDraft();
            setGiven(all);
            onAnswer(checkWords(task, all), all.join(', '));
          }}
        >
          Готово
        </Button>
      )}
    </div>
  );
}
