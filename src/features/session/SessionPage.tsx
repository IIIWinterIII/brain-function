import { useCallback, useEffect, useState } from 'react';
import { CircleHelp, Pause, SkipForward } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router';
import { findCategory, findExercise } from '@/core/catalog';
import type { Mark } from '@/core/check';
import { LADDERS } from '@/core/placement';
import type { ActiveSession, Source } from '@/core/state';
import { paceGoal } from '@/core/stats';
import type { Task } from '@/core/types';
import { answer, finish, getExitPath, next, saveTime, skipBlock } from '@/store/actions';
import { clock } from '@/store/clock';
import { playSound } from '@/store/sound';
import { useAppState } from '@/store/store';
import { Button, Dialog, IconButton, Steps } from '@/components/ui';
import { clockText, seconds } from '@/components/format';
import { Feedback, type Answered } from './Feedback';
import { TaskView } from './TaskView';
import css from './session.module.scss';

/** Верный ответ на короткое задание листается сам: лишнее нажатие сбивает ритм. */
const AUTO_NEXT_MS = 900;

/** Время части с точностью до секунды, вместе с ещё не сохранённым. */
function useBlockMs(session: ActiveSession): number {
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return session.blockMs + clock.pending();
}

/** Сколько всего заданий, если список известен заранее. */
const listLength = (source: Source): number =>
  source.type === 'table-exam' ? source.queue.length : source.type === 'queue' ? source.tasks.length : 0;

/** Проверки: без подсказок и разбора по ходу. */
const isSilent = (source: Source): boolean =>
  source.type === 'table-exam' || source.type === 'placement' || (source.type === 'queue' && source.test);

function Track({ session }: { session: ActiveSession }) {
  const ms = useBlockMs(session);
  const block = session.blocks[session.index];
  const total = listLength(block.source);
  const share = total ? (session.shown - 1) / total : block.minutes ? ms / (block.minutes * 60_000) : 0;
  if (!total && !block.minutes) return null;
  return (
    <div className={css.track} role="img" aria-label={`Часть ${session.index + 1} из ${session.blocks.length}`}>
      {session.blocks.map((_, i) => (
        <i key={i}>
          <b style={{ width: `${i < session.index ? 100 : i > session.index ? 0 : Math.min(100, Math.max(0, share * 100))}%` }} />
        </i>
      ))}
    </div>
  );
}

function BlockStatus({ session, timer }: { session: ActiveSession; timer: boolean }) {
  const ms = useBlockMs(session);
  const block = session.blocks[session.index];
  if (block.source.type === 'placement') {
    return (
      <span>
        {LADDERS[block.source.ladder]?.title ?? 'Готово'}, {block.source.ladder + 1} из {LADDERS.length}
      </span>
    );
  }
  const total = listLength(block.source);
  if (total) {
    return (
      <span>
        {session.shown} из {total}
      </span>
    );
  }
  if (!timer || !block.minutes) return <span>Задание {session.shown}</span>;
  const left = block.minutes * 60_000 - ms;
  return <span>{left > 0 ? `Осталось ${clockText(left)}` : 'Последнее задание части'}</span>;
}

function BlockIntro({ session, onLeave }: { session: ActiveSession; onLeave: (path: string | null) => void }) {
  const block = session.blocks[session.index];
  const category =
    block.source.type === 'category' ? block.source.category : block.source.type === 'table' ? 'table' : null;
  return (
    <div className={css.intro}>
      <h1>{block.title}</h1>
      <p>
        Часть {session.index + 1} из {session.blocks.length}
        {block.minutes && `, около ${block.minutes} минут`}.{' '}
        {category === 'written'
          ? 'Приготовьте лист бумаги и ручку.'
          : category && `${findCategory(category)?.description}.`}
      </p>
      <div>
        <Button wide autoFocus onClick={() => onLeave(next())}>
          Начать
        </Button>
        <Button wide variant="quiet" onClick={() => onLeave(skipBlock())}>
          Пропустить часть
        </Button>
      </div>
    </div>
  );
}

const TABLE_HINT = [
  'Опирайтесь на лёгкие примеры: на 5 и на 10.',
  'От перестановки чисел ответ не меняется: 8 × 3 — то же, что 3 × 8.',
];

const OTHER_HINT = [
  'Отвечайте тем, что помните, даже если не уверены: попытка вспомнить уже закрепляет.',
  'После ошибки прочитайте разбор вслух. Задание вернётся ещё раз.',
];

/** Одно задание: ответ, разбор, повтор. Пересоздаётся для каждого нового задания. */
function TaskScreen({ session, task, paused }: { session: ActiveSession; task: Task; paused: boolean }) {
  const { settings, history } = useAppState();
  const navigate = useNavigate();
  const [answered, setAnswered] = useState<Answered | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [hint, setHint] = useState(false);
  const exam = isSilent(session.blocks[session.index].source);
  const exercise = findExercise(task.exerciseId);
  const goal = settings.timer && !exam ? paceGoal(history, task.exerciseId) : null;

  const goNext = useCallback(() => {
    const path = next();
    window.scrollTo({ top: 0 });
    if (path) void navigate(path, { replace: true });
  }, [navigate]);

  const quick = task.kind === 'number' || task.kind === 'choice' || task.kind === 'write' || task.kind === 'order';
  const auto = !!answered && answered.mark.correct && quick && !answered.change && !answered.practice;
  useEffect(() => {
    if (!auto || paused) return;
    const id = setTimeout(goNext, AUTO_NEXT_MS);
    return () => clearTimeout(id);
  }, [auto, paused, goNext]);

  const onAnswer = (mark: Mark, given?: string) => {
    const practice = attempt > 0;
    const change = practice ? null : answer(mark);
    if (exam) {
      goNext();
      return;
    }
    if (settings.sound) playSound(mark.correct ? 'right' : 'wrong');
    setAnswered({ mark, given, change, practice });
  };

  return (
    <>
      <TaskView
        key={attempt}
        task={task}
        running={!paused}
        timer={settings.timer}
        locked={answered !== null}
        onReady={() => clock.startTask()}
        onAnswer={onAnswer}
      />
      {answered ? (
        <Feedback
          task={task}
          answered={answered}
          onNext={goNext}
          onRetry={() => {
            setAnswered(null);
            setAttempt(attempt + 1);
            window.scrollTo({ top: 0 });
          }}
        />
      ) : exam ? (
        <Button variant="quiet" onClick={() => onAnswer({ score: 0, correct: false })}>
          {task.exerciseId === 'table' ? 'Не помню' : 'Не знаю'}
        </Button>
      ) : (
        <>
          <div className={css.tools}>
            <Button variant="quiet" icon={CircleHelp} aria-expanded={hint} onClick={() => setHint(!hint)}>
              Как решать
            </Button>
            <Button variant="quiet" icon={SkipForward} onClick={goNext}>
              Пропустить
            </Button>
          </div>
          {hint && <Steps items={exercise?.howTo ?? (task.exerciseId === 'table' ? TABLE_HINT : OTHER_HINT)} />}
          {goal && (
            <p className={css.note}>
              Точность стабильная, можно понемногу ускоряться. Ваш ориентир — {seconds(goal)} на задание.
            </p>
          )}
        </>
      )}
    </>
  );
}

export function SessionPage() {
  const { active: session, settings } = useAppState();
  const navigate = useNavigate();
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const onVisibility = () => {
      setVisible(!document.hidden);
      if (document.hidden) {
        clock.halt();
        saveTime();
        setPaused(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const running = !paused && visible && session?.phase === 'task';
  useEffect(() => {
    if (!running) return;
    clock.run();
    return () => {
      clock.halt();
      saveTime();
    };
  }, [running]);

  if (!session) return <Navigate to={getExitPath()} replace />;

  const leave = (path: string | null) => {
    setPaused(false);
    if (path) void navigate(path, { replace: true });
  };
  const block = session.blocks[session.index];

  return (
    <main className={css.page}>
      <header className={css.top}>
        <div>
          <strong>{session.phase === 'intro' ? session.title : block.title}</strong>
          {session.phase === 'task' && <BlockStatus session={session} timer={settings.timer} />}
        </div>
        <IconButton label="Пауза" icon={Pause} onClick={() => setPaused(true)} />
      </header>
      <Track session={session} />
      {session.phase === 'intro' ? (
        <BlockIntro key={session.index} session={session} onLeave={leave} />
      ) : session.task ? (
        <div key={`${session.id}-${session.index}-${session.shown}`} className={css.body}>
          <TaskOrResume session={session} task={session.task} paused={paused} onLeave={leave} />
        </div>
      ) : (
        <ResumeCard onLeave={leave} />
      )}
      {paused && (
        <Dialog
          title="Пауза"
          onClose={() => setPaused(false)}
          actions={
            <>
              <Button onClick={() => setPaused(false)}>Продолжить</Button>
              {session.blocks.length > 1 && (
                <Button variant="secondary" onClick={() => leave(skipBlock())}>
                  Пропустить эту часть
                </Button>
              )}
              <Button variant="secondary" onClick={() => leave('/')}>
                Выйти и вернуться позже
              </Button>
              <Button variant="quiet" onClick={() => leave(finish())}>
                Завершить занятие
              </Button>
            </>
          }
        >
          <p>Время остановлено. Всё, что вы уже решили, сохранено.</p>
        </Dialog>
      )}
    </main>
  );
}

/** После перезагрузки страницы на решённом задании предлагаем следующее, а не решать его заново. */
function TaskOrResume({
  session,
  task,
  paused,
  onLeave,
}: {
  session: ActiveSession;
  task: Task;
  paused: boolean;
  onLeave: (path: string | null) => void;
}) {
  const [alreadyAnswered] = useState(session.answered);
  return alreadyAnswered ? (
    <ResumeCard onLeave={onLeave} />
  ) : (
    <TaskScreen session={session} task={task} paused={paused} />
  );
}

function ResumeCard({ onLeave }: { onLeave: (path: string | null) => void }) {
  return (
    <div className={css.intro}>
      <h1>Продолжим?</h1>
      <p>Занятие сохранено на том месте, где вы остановились.</p>
      <div>
        <Button wide autoFocus onClick={() => onLeave(next())}>
          Следующее задание
        </Button>
      </div>
    </div>
  );
}
