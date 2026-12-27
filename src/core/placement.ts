import type { ExerciseProgress } from './adaptive';
import { newProgress } from './adaptive';
import type { Level } from './types';

/**
 * Стартовая проверка: шесть лесенок заданий, каждая идёт вверх до первой ошибки.
 * По итогу уровни только повышаются, и осторожно: лучше начать чуть легче, чем с неудач.
 */
export interface Ladder {
  title: string;
  /** Упражнение, которым проверяем. */
  probe: string;
  /** Упражнения, которые получают тот же уровень. */
  same: readonly string[];
  /** Более трудные соседи: на уровень ниже. */
  near: readonly string[];
}
export const LADDERS: readonly Ladder[] = [
  { title: 'Сложение', probe: 'add-two', same: ['add-single', 'add-two-one'], near: ['add-carry', 'add-many'] },
  { title: 'Вычитание', probe: 'sub-two', same: ['sub-simple'], near: ['sub-borrow', 'sub-chain'] },
  { title: 'Умножение', probe: 'mul-two-one', same: ['mul-ten', 'mul-table-mix'], near: [] },
  { title: 'Деление', probe: 'div-simple', same: [], near: ['div-exact', 'div-hard'] },
  { title: 'Память на числа', probe: 'mem-digits', same: [], near: ['mem-sequence', 'mem-back'] },
  { title: 'Числовые ряды', probe: 'log-sequence', same: [], near: ['log-pattern'] },
];

export interface PlacementState {
  status: 'new' | 'dismissed' | 'done';
  /** Сколько ступеней пройдено в каждой лесенке. */
  results: number[];
}

const raise = (prev: ExerciseProgress | undefined, target: number): ExerciseProgress => {
  const base = prev ?? newProgress();
  const level = Math.max(1, Math.min(5, target)) as Level;
  // Уровень, выбранный вручную, и уже достигнутое не трогаем
  if (!base.auto || level <= base.level) return base;
  return { level, passed: Math.max(base.passed, level - 1), auto: true, recent: [] };
};

export function applyPlacement(
  progress: Record<string, ExerciseProgress>,
  results: readonly number[],
): Record<string, ExerciseProgress> {
  const out = { ...progress };
  LADDERS.forEach((ladder, i) => {
    const steps = results[i] ?? 0;
    for (const id of [ladder.probe, ...ladder.same]) out[id] = raise(out[id], steps);
    for (const id of ladder.near) out[id] = raise(out[id], steps - 1);
  });
  return out;
}
