import { categoryOf, CATEGORIES, EXERCISES } from './catalog';
import { ALL_FACTS, isMastered } from './srs';
import type { AppState, ExerciseTotals, SessionRecord } from './state';
import type { CategoryId } from './types';

export interface Sum {
  n: number;
  ok: number;
  ms: number;
}
const zero = (): Sum => ({ n: 0, ok: 0, ms: 0 });
const plus = (a: Sum, b: Sum): Sum => ({ n: a.n + b.n, ok: a.ok + b.ok, ms: a.ms + b.ms });

export const accuracy = (s: Sum): number | null => (s.n ? s.ok / s.n : null);
export const averageMs = (s: Sum): number | null => (s.n ? s.ms / s.n : null);

export const sumRecord = (record: SessionRecord): Sum => Object.values(record.items).reduce<Sum>(plus, zero());
export const sumHistory = (history: readonly SessionRecord[]): Sum =>
  history.map(sumRecord).reduce(plus, zero());

export function totals(history: readonly SessionRecord[]) {
  const sum = sumHistory(history);
  return {
    sessions: history.length,
    ms: history.reduce((t, r) => t + r.ms, 0),
    tasks: sum.n,
    correct: sum.ok,
    mistakes: sum.n - sum.ok,
    accuracy: accuracy(sum),
    averageMs: averageMs(sum),
  };
}

/** Начало суток по местному времени, со сдвигом в днях (безопасно при переводе часов). */
export function startOfDay(time: number, shiftDays = 0): number {
  const d = new Date(time);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + shiftDays).getTime();
}

export interface DayPoint {
  day: number;
  /** Время занятий, мс. */
  ms: number;
  n: number;
  ok: number;
}

export function dailySeries(history: readonly SessionRecord[], days: number, now: number): DayPoint[] {
  return Array.from({ length: days }, (_, i) => {
    const day = startOfDay(now, i - days + 1);
    const end = startOfDay(now, i - days + 2);
    const records = history.filter((r) => r.at >= day && r.at < end);
    const sum = sumHistory(records);
    return { day, ms: records.reduce((t, r) => t + r.ms, 0), n: sum.n, ok: sum.ok };
  });
}

type Entry = [exerciseId: string, totals: ExerciseTotals];
const entriesOf = (history: readonly SessionRecord[], category?: CategoryId): Entry[] =>
  history
    .flatMap((r) => Object.entries(r.items))
    .filter(([id]) => !category || categoryOf(id) === category);

export function byCategory(history: readonly SessionRecord[]): { id: CategoryId; title: string; sum: Sum }[] {
  return CATEGORIES.map(({ id, title }) => ({
    id,
    title,
    sum: entriesOf(history, id).reduce((s, [, t]) => plus(s, t), zero()),
  }));
}

export function byExercise(history: readonly SessionRecord[]): Map<string, Sum> {
  const map = new Map<string, Sum>();
  for (const [id, t] of entriesOf(history)) map.set(id, plus(map.get(id) ?? zero(), t));
  return map;
}

export type TrendKind = 'up' | 'down' | 'same' | 'unknown';
export interface Trend {
  kind: TrendKind;
  now: Sum;
  before: Sum;
  /** Среднее изменение уровня по упражнениям, которые были в обоих периодах. */
  levelDelta: number;
}

/** Меньше этого числа заданий в периоде — сравнивать рано. */
export const TREND_MIN = 10;

/**
 * Сравнивает последние days дней с такими же днями до них.
 * Сначала смотрим на сложность: 80% на трудном уровне — это рост, даже если раньше было 95% на лёгком.
 */
export function trend(
  history: readonly SessionRecord[],
  category: CategoryId,
  days: number,
  now: number,
): Trend {
  const border = startOfDay(now, 1 - days);
  const start = startOfDay(now, 1 - 2 * days);
  const recent = entriesOf(history.filter((r) => r.at >= border), category);
  const older = entriesOf(history.filter((r) => r.at >= start && r.at < border), category);
  const sumOf = (list: Entry[]) => list.reduce((s, [, t]) => plus(s, t), zero());
  const [nowSum, before] = [sumOf(recent), sumOf(older)];

  const lastLevel = (list: Entry[]) => new Map(list.map(([id, t]) => [id, t.level]));
  const levelsNow = lastLevel(recent);
  const levelsBefore = lastLevel(older);
  const deltas = [...levelsNow].flatMap(([id, level]) => {
    const old = levelsBefore.get(id);
    return old === undefined ? [] : [level - old];
  });
  const levelDelta = deltas.length ? deltas.reduce((a, b) => a + b, 0) / deltas.length : 0;

  let kind: TrendKind = 'unknown';
  if (nowSum.n >= TREND_MIN && before.n >= TREND_MIN) {
    const diff = nowSum.ok / nowSum.n - before.ok / before.n;
    if (levelDelta >= 0.25) kind = 'up';
    else if (levelDelta <= -0.25) kind = 'down';
    else kind = diff >= 0.05 ? 'up' : diff <= -0.05 ? 'down' : 'same';
  }
  return { kind, now: nowSum, before, levelDelta };
}

/** Упражнения, где ошибок больше всего (от пяти заданий и ниже 85% верных). */
export function hardest(history: readonly SessionRecord[], limit = 5) {
  return [...byExercise(history)]
    .filter(([, s]) => s.n >= 5 && s.ok / s.n < 0.85)
    .map(([id, sum]) => ({ id, sum, accuracy: sum.ok / sum.n }))
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, limit);
}

/** Общий прогресс: пройденные уровни упражнений и освоенные примеры таблицы. */
export function overallProgress(state: AppState) {
  const levels = EXERCISES.reduce((s, e) => s + (state.progress[e.id]?.passed ?? 0), 0);
  const levelsTotal = EXERCISES.length * 5;
  const facts = ALL_FACTS.filter((k) => isMastered(state.facts[k])).length;
  return {
    levels,
    levelsTotal,
    facts,
    factsTotal: ALL_FACTS.length,
    share: (levels + facts) / (levelsTotal + ALL_FACTS.length),
  };
}

/**
 * Ориентир по скорости. Появляется только при стабильной точности (90% на 20 и более заданиях)
 * и всегда считается от собственного среднего времени.
 */
export function paceGoal(history: readonly SessionRecord[], exerciseId: string): number | null {
  const last: Sum[] = [];
  let count = 0;
  for (let i = history.length - 1; i >= 0 && count < 20; i--) {
    const t = history[i].items[exerciseId];
    if (t) {
      last.push(t);
      count += t.n;
    }
  }
  const sum = last.reduce(plus, zero());
  if (sum.n < 20 || sum.ok / sum.n < 0.9) return null;
  return Math.max(1000, (sum.ms / sum.n) * 0.9);
}
