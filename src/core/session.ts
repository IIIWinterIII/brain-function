import { newProgress, updateProgress, type LevelChange } from './adaptive';
import { exercisesOf, findExercise } from './catalog';
import { dueMistakes, taskKey, updateMistakes } from './review';
import { pick, shuffle, weightedPick, type Rng } from './rng';
import { ALL_FACTS, answerFact, factTask, factsOf, factsToFix, nextFact } from './srs';
import type { ActiveSession, AppState, Block, SessionRecord, Source } from './state';
import type { CategoryId, Exercise, Outcome, Task } from './types';

/** Чем чаще ошибки ждут повторения, тем полезнее, но занятие не должно состоять из них одних. */
const MISTAKE_CHANCE = 0.35;
const RECENT_KEYS = 4;
/** Ответ дольше пяти минут — почти наверняка перерыв, в среднее время он не идёт целиком. */
const MAX_ANSWER_MS = 5 * 60_000;

export const progressOf = (state: AppState, exerciseId: string) =>
  state.progress[exerciseId] ?? newProgress();

/** Упражнения, которые входят в общую тренировку категории: сначала три, дальше по мере успехов. */
export function mixPool(state: AppState, category: CategoryId): Exercise[] {
  const all = exercisesOf(category);
  const passed = all.filter((e) => progressOf(state, e.id).passed > 0).length;
  return all.slice(0, 3 + passed);
}

export function startSession(
  state: AppState,
  options: { title: string; blocks: Block[]; daily?: boolean },
  now: number,
): AppState {
  // Незаконченное занятие не пропадает: его результаты уходят в историю
  const base = finishSession(state, false).state;
  const active: ActiveSession = {
    id: now.toString(36),
    daily: options.daily ?? false,
    title: options.title,
    startedAt: now,
    blocks: options.blocks,
    index: 0,
    phase: options.blocks.length > 1 ? 'intro' : 'task',
    blockMs: 0,
    totalMs: 0,
    shown: 0,
    task: null,
    answered: false,
    recent: [],
    items: {},
    wrongFacts: [],
  };
  return { ...base, active };
}

function mistakeFor(
  state: AppState,
  session: ActiveSession,
  match: (exerciseId: string) => boolean,
  rng: Rng,
  now: number,
): Task | null {
  const ready = dueMistakes(state.mistakes, now).filter(
    (m) => match(m.task.exerciseId) && !session.recent.includes(m.key),
  );
  return ready.length ? reshuffleOptions(pick(rng, ready).task, rng) : null;
}

/** При повторении варианты стоят в другом порядке: запоминать нужно решение, а не место кнопки. */
function reshuffleOptions(task: Task, rng: Rng): Task {
  if (task.kind !== 'choice' || task.options.some((o) => o.figure)) return task;
  const options = shuffle(rng, task.options);
  return { ...task, options, correct: options.indexOf(task.options[task.correct]) };
}

function generateFresh(state: AppState, session: ActiveSession, exercise: Exercise, rng: Rng): Task {
  const level = progressOf(state, exercise.id).level;
  const make = () => exercise.generate(rng, level, { recentTexts: state.recentTexts });
  let task = make();
  // У простых уровней мало вариантов: стараемся не показывать одно и то же подряд
  const distinct = task.kind === 'number' || task.kind === 'choice';
  for (let i = 0; distinct && i < 12 && session.recent.includes(taskKey(task)); i++) task = make();
  return task;
}

/** Следующее задание части или null, если заданий больше нет. */
function makeTask(state: AppState, session: ActiveSession, source: Source, rng: Rng, now: number): Task | null {
  switch (source.type) {
    case 'table':
      return factTask(rng, nextFact(rng, state.facts, source.numbers, session.recent, now));
    case 'table-mistakes': {
      const ready = factsToFix(state.facts).filter(
        (k) => state.facts[k].fixing > 0 || state.facts[k].due <= now,
      );
      if (!ready.length) return null;
      const other = ready.filter((k) => !session.recent.slice(-1).includes(k));
      return factTask(rng, pick(rng, other.length ? other : ready));
    }
    case 'table-exam': {
      const key = source.queue[session.shown];
      return key ? factTask(rng, key) : null;
    }
    case 'mistakes': {
      const ready = dueMistakes(state.mistakes, now);
      if (!ready.length) return null;
      const other = ready.filter((m) => !session.recent.slice(-1).includes(m.key));
      return reshuffleOptions(pick(rng, other.length ? other : ready).task, rng);
    }
    case 'exercise': {
      const exercise = findExercise(source.exerciseId);
      if (!exercise) return null;
      const again =
        rng() < MISTAKE_CHANCE && mistakeFor(state, session, (id) => id === exercise.id, rng, now);
      return again || generateFresh(state, session, exercise, rng);
    }
    case 'category': {
      const pool = mixPool(state, source.category);
      const again =
        rng() < MISTAKE_CHANCE &&
        mistakeFor(state, session, (id) => findExercise(id)?.category === source.category, rng, now);
      if (again) return again;
      const last = session.task?.exerciseId;
      const choices = pool.length > 1 ? pool.filter((e) => e.id !== last) : pool;
      const exercise = weightedPick(rng, choices, (e) => {
        const { recent, passed } = progressOf(state, e.id);
        // Полностью пройденное встречается реже, трудное — чаще
        return (passed === 5 ? 0.4 : 1) + recent.filter((ok) => !ok).length * 0.25;
      });
      return generateFresh(state, session, exercise, rng);
    }
  }
}

const blockIsOver = (session: ActiveSession, block: Block): boolean =>
  block.minutes !== null && session.shown > 0 && session.blockMs >= block.minutes * 60_000;

/**
 * Показывает следующее задание, переходит к следующей части или завершает занятие.
 * finished — запись в истории, если занятие закончилось.
 */
export function advance(
  state: AppState,
  rng: Rng,
  now: number,
): { state: AppState; finished: SessionRecord | null; done: boolean } {
  const session = state.active;
  if (!session) return { state, finished: null, done: true };
  const block = session.blocks[session.index];
  const task = blockIsOver(session, block) ? null : makeTask(state, session, block.source, rng, now);
  if (!task) return nextBlock(state);
  const key = task.kind === 'number' && task.fact ? task.fact : taskKey(task);
  return {
    state: {
      ...state,
      recentTexts:
        task.kind === 'text' ? [...state.recentTexts, task.textId].slice(-40) : state.recentTexts,
      active: {
        ...session,
        phase: 'task',
        task,
        answered: false,
        shown: session.shown + 1,
        recent: [...session.recent, key].slice(-RECENT_KEYS),
      },
    },
    finished: null,
    done: false,
  };
}

/** Переход к следующей части — по времени или по желанию пользователя. */
export function nextBlock(state: AppState) {
  const session = state.active;
  if (!session) return { state, finished: null, done: true };
  if (session.index + 1 >= session.blocks.length) {
    const result = finishSession(state, true);
    return { state: result.state, finished: result.record, done: true };
  }
  const active: ActiveSession = {
    ...session,
    index: session.index + 1,
    phase: 'intro',
    blockMs: 0,
    shown: 0,
    task: null,
    answered: false,
    recent: [],
  };
  return { state: { ...state, active }, finished: null, done: false };
}

/** Записывает ответ: статистика, сложность, повторение ошибок, таблица умножения. */
export function recordAnswer(
  state: AppState,
  outcome: Outcome,
  now: number,
): { state: AppState; change: LevelChange } {
  const session = state.active;
  if (!session?.task || session.answered) return { state, change: null };
  const { task } = session;
  const { exerciseId } = task;
  const before = session.items[exerciseId] ?? { n: 0, ok: 0, ms: 0, level: task.level };
  const items = {
    ...session.items,
    [exerciseId]: {
      n: before.n + 1,
      ok: before.ok + (outcome.correct ? 1 : 0),
      ms: before.ms + Math.min(outcome.timeMs, MAX_ANSWER_MS),
      level: task.level,
    },
  };
  let next: AppState = { ...state, active: { ...session, items, answered: true } };

  if (task.kind === 'number' && task.fact) {
    const { fact } = task;
    next = {
      ...next,
      facts: { ...state.facts, [fact]: answerFact(state.facts[fact], outcome.correct, now) },
    };
    if (!outcome.correct && next.active) {
      next.active = { ...next.active, wrongFacts: [...new Set([...session.wrongFacts, fact])] };
    }
    return { state: next, change: null };
  }

  const exercise = findExercise(exerciseId);
  if (!exercise) return { state: next, change: null };
  if (exercise.repeatMistakes) {
    next = { ...next, mistakes: updateMistakes(state.mistakes, task, outcome.correct, now) };
  }
  const progress = progressOf(state, exerciseId);
  // Повторение старой ошибки с другого уровня на текущую сложность не влияет
  if (task.level !== progress.level) return { state: next, change: null };
  const updated = updateProgress(progress, outcome.correct, exercise.window);
  return {
    state: { ...next, progress: { ...state.progress, [exerciseId]: updated.progress } },
    change: updated.change,
  };
}

export function addTime(state: AppState, ms: number): AppState {
  if (!state.active || ms <= 0) return state;
  const { active } = state;
  return {
    ...state,
    active: { ...active, blockMs: active.blockMs + ms, totalMs: active.totalMs + ms },
  };
}

/** Закрывает занятие. Без единого ответа в историю ничего не попадает. */
export function finishSession(
  state: AppState,
  completed: boolean,
): { state: AppState; record: SessionRecord | null } {
  const session = state.active;
  if (!session) return { state, record: null };
  if (Object.keys(session.items).length === 0) return { state: { ...state, active: null }, record: null };
  const exam = session.blocks[0].source.type === 'table-exam' ? session.blocks[0].source : null;
  const record: SessionRecord = {
    id: session.id,
    daily: session.daily,
    title: session.title,
    at: session.startedAt,
    ms: session.totalMs,
    completed,
    items: session.items,
    ...(exam ? { exam: { kind: exam.kind, wrong: session.wrongFacts } } : {}),
  };
  return { state: { ...state, active: null, history: [...state.history, record] }, record };
}

export const examBlock = (rng: Rng): Block => ({
  title: 'Экзамен по таблице',
  minutes: null,
  source: { type: 'table-exam', kind: 'exam', queue: shuffle(rng, ALL_FACTS) },
});

export const checkBlock = (rng: Rng, numbers: readonly number[]): Block => ({
  title: 'Проверка знаний',
  minutes: null,
  source: { type: 'table-exam', kind: 'check', queue: shuffle(rng, factsOf(numbers)).slice(0, 15) },
});
