import { newProgress, updateProgress, type LevelChange } from './adaptive';
import { exercisesOf, findExercise } from './catalog';
import { lessonsOf, findLesson, answerWord, type EnglishState } from './english/course';
import { updateMilestones } from './milestones';
import { applyPlacement, LADDERS } from './placement';
import { addReading } from './recall';
import { dueMistakes, taskKey, updateMistakes } from './review';
import { pick, seededRng, shuffle, weightedPick, type Rng } from './rng';
import { ALL_FACTS, answerFact, factTask, factsOf, factsToFix, nextFact } from './srs';
import type { ActiveSession, AppState, Block, QueueGoal, SessionRecord, Source } from './state';
import type { CategoryId, Exercise, Level, Outcome, Task } from './types';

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
    case 'queue':
      return source.tasks[session.shown] ?? null;
    case 'placement': {
      const exercise = findExercise(LADDERS[source.ladder]?.probe ?? '');
      return exercise ? exercise.generate(rng, source.level) : null;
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
        task.exerciseId === 'read-text' && task.kind === 'text' ? [...state.recentTexts, task.textId].slice(-40) : state.recentTexts,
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
  const { source } = session.blocks[session.index];
  if (source.type === 'placement') return { state: climb(state, session, source, outcome.correct), change: null };
  const before = session.items[exerciseId] ?? { n: 0, ok: 0, ms: 0, level: task.level };
  // Повтор ошибки в конце списка закрепляет слово, но результат урока не меняет
  const again = source.type === 'queue' && session.shown > source.first;
  const items = again ? session.items : {
    ...session.items,
    [exerciseId]: {
      n: before.n + 1,
      ok: before.ok + (outcome.correct ? 1 : 0),
      ms: before.ms + Math.min(outcome.timeMs, MAX_ANSWER_MS),
      level: task.level,
    },
  };
  let next: AppState = {
    ...state,
    milestones: updateMilestones(state.milestones, task, outcome.correct, now),
    active: { ...session, items, answered: true },
  };
  if (source.type === 'queue' && next.active && !outcome.correct && !again) {
    next.active = source.test
      ? { ...next.active, wrongFacts: [...session.wrongFacts, reviewLine(task)] }
      : source.once ? next.active : replaceSource(next.active, { ...source, tasks: [...source.tasks, reshuffleOptions(task, seededRng(now))] });
  }
  if ('word' in task && task.word) {
    next = { ...next, english: answerWord(state.english, task.word, outcome.correct, now) };
  }
  if (task.kind === 'text' && !task.english) {
    next = {
      ...next,
      readings: task.recall
        ? state.readings.filter((r) => r.textId !== task.textId)
        : exerciseId === 'read-text' ? addReading(state.readings, task.textId, now) : state.readings,
    };
  }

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

/** Проверка уровня засчитывает все его уроки только при уверенном результате. */
export const LEVEL_TEST_PASS = 0.8;

function closeGoal(state: EnglishState, goal: QueueGoal, share: number, at: number): EnglishState {
  const lessons = { ...state.lessons };
  const words = { ...state.words };
  const save = (id: string, best: number) =>
    void (lessons[id] = { best: Math.max(best, lessons[id]?.best ?? 0), at });
  if (goal.type === 'lesson') {
    save(goal.id, share);
    // Слова урока, до которых практика не дошла, тоже попадают в повторение
    for (const { en } of findLesson(goal.id)?.words ?? []) {
      words[en] ??= { box: 0, due: at, right: 0, wrong: 0, fixing: 0 };
    }
  } else if (share >= LEVEL_TEST_PASS) {
    for (const { id } of lessonsOf(goal.id)) save(id, share);
  }
  return { lessons, words };
}

const replaceSource = (session: ActiveSession, source: Source): ActiveSession => ({
  ...session,
  blocks: session.blocks.map((b, i) => (i === session.index ? { ...b, source } : b)),
});

/** Стартовая проверка: верно — ступень выше, ошибка — следующая лесенка. В статистику не идёт. */
function climb(
  state: AppState,
  session: ActiveSession,
  source: Extract<Source, { type: 'placement' }>,
  correct: boolean,
): AppState {
  const higher = correct && source.level < 5;
  const next: Source = higher
    ? { ...source, level: (source.level + 1) as Level }
    : { type: 'placement', ladder: source.ladder + 1, level: 1, results: [...source.results, correct ? 5 : source.level - 1] };
  return { ...state, active: { ...replaceSource(session, next), answered: true } };
}

/** Строка разбора для проверки уровня: вопрос и верный ответ. */
function reviewLine(task: Task): string {
  const right =
    task.kind === 'choice' ? task.options[task.correct].label
    : task.kind === 'write' ? task.answer
    : task.kind === 'order' ? task.answers[0]
    : '';
  return right ? `${task.prompt} — ${right}` : task.prompt;
}

/** Закрывает занятие. Без единого ответа в историю ничего не попадает. */
export function finishSession(
  state: AppState,
  completed: boolean,
): { state: AppState; record: SessionRecord | null } {
  const session = state.active;
  if (!session) return { state, record: null };
  const { source } = session.blocks[0];
  if (source.type === 'placement' && completed) {
    const progress = applyPlacement(state.progress, source.results);
    const placement = { status: 'done' as const, results: source.results };
    return { state: { ...state, active: null, progress, placement }, record: null };
  }
  if (Object.keys(session.items).length === 0) return { state: { ...state, active: null }, record: null };
  const kind = source.type === 'table-exam' ? source.kind : source.type === 'queue' && source.test ? 'test' : null;
  const goal = source.type === 'queue' ? source.goal : undefined;
  const reached = completed && goal ? goal : null;
  const record: SessionRecord = {
    id: session.id,
    daily: session.daily,
    title: session.title,
    at: session.startedAt,
    ms: session.totalMs,
    completed,
    items: session.items,
    ...(kind ? { exam: { kind, wrong: session.wrongFacts } } : {}),
    ...(reached?.type === 'lesson' ? { lesson: reached.id } : {}),
  };
  const ok = Object.values(session.items).reduce((s, t) => s + t.ok, 0);
  const share = source.type === 'queue' ? ok / source.first : 0;
  const english = reached ? closeGoal(state.english, reached, share, session.startedAt) : state.english;
  return { state: { ...state, active: null, english, history: [...state.history, record] }, record };
}

export const examBlock = (rng: Rng): Block => ({
  title: 'Экзамен по таблице',
  minutes: null,
  source: { type: 'table-exam', kind: 'exam', queue: shuffle(rng, ALL_FACTS) },
});

export const queueBlock = (title: string, tasks: Task[], options: { test?: boolean; once?: boolean; goal?: QueueGoal } = {}): Block => ({
  title,
  minutes: null,
  source: { type: 'queue', tasks, first: tasks.length, test: options.test ?? false, ...(options.once ? { once: true } : {}), ...(options.goal ? { goal: options.goal } : {}) },
});

export const placementBlock = (): Block => ({
  title: 'Подбор уровня',
  minutes: null,
  source: { type: 'placement', ladder: 0, level: 1, results: [] },
});

export const checkBlock = (rng: Rng, numbers: readonly number[]): Block => ({
  title: 'Проверка знаний',
  minutes: null,
  source: { type: 'table-exam', kind: 'check', queue: shuffle(rng, factsOf(numbers)).slice(0, 15) },
});
