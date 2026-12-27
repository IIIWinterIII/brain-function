import { weightedPick, type Rng } from './rng';
import { mulSteps } from './generators/mental';
import type { NumberTask } from './types';

/**
 * Интервальное повторение таблицы умножения.
 * 6 × 7 и 7 × 6 — один и тот же факт, поэтому в таблице 55 уникальных примеров.
 */
export interface FactState {
  /** Ступень 0–5: чем выше, тем реже повторение. */
  box: number;
  /** Когда пора повторить (мс). */
  due: number;
  right: number;
  wrong: number;
  /** Ошибка ещё не закрыта верным ответом дважды подряд. */
  fixing: number;
}
export type FactMap = Record<string, FactState>;

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
/** Пауза перед следующим повторением для каждой ступени. */
export const INTERVALS = [0, 10 * MINUTE, DAY, 3 * DAY, 7 * DAY, 16 * DAY] as const;
/** С этой ступени пример считается освоенным: верные ответы были минимум в два разных дня. */
export const MASTERED_BOX = 3;
/** Сколько новых примеров изучается одновременно. */
const ACTIVE_NEW = 6;

export function factKey(a: number, b: number): string {
  return a <= b ? `${a}x${b}` : `${b}x${a}`;
}
export function parseFact(key: string): [number, number] {
  const [a, b] = key.split('x').map(Number);
  return [a, b];
}

/** От лёгких чисел к трудным. */
const LEARN_ORDER = [1, 2, 10, 5, 3, 4, 9, 6, 8, 7];
export const ALL_FACTS: readonly string[] = (() => {
  const seen = new Set<string>();
  LEARN_ORDER.forEach((n, i) => {
    // Число соединяется со всеми, что уже пройдены: новое вводится понемногу
    LEARN_ORDER.slice(0, i + 1).forEach((m) => seen.add(factKey(n, m)));
  });
  return [...seen];
})();

export const factsOf = (numbers: readonly number[]): string[] =>
  numbers.length === 0
    ? [...ALL_FACTS]
    : ALL_FACTS.filter((key) => parseFact(key).some((n) => numbers.includes(n)));

export const isMastered = (fact: FactState | undefined): boolean =>
  !!fact && fact.box >= MASTERED_BOX && fact.fixing === 0;

export function answerFact(state: FactState | undefined, correct: boolean, now: number): FactState {
  const prev = state ?? { box: 0, due: 0, right: 0, wrong: 0, fixing: 0 };
  if (!correct) {
    // Откат на две ступени, а не в самое начало: ошибка — не повод всё обнулять
    return { ...prev, box: Math.max(0, prev.box - 2), due: now, wrong: prev.wrong + 1, fixing: 2 };
  }
  const fixing = Math.max(0, prev.fixing - 1);
  const right = prev.right + 1;
  // Ступень растёт, только когда подошёл срок: десять ответов подряд не равны памяти на неделю
  if (fixing > 0) return { ...prev, right, fixing };
  if (prev.due > now) return { ...prev, right, fixing };
  const box = Math.min(5, prev.box + 1);
  return { ...prev, right, fixing, box, due: now + INTERVALS[box] };
}

/** Вес примера: ошибки и подошедшие сроки — чаще, выученное — редко. */
export function factWeight(state: FactState | undefined, now: number): number {
  if (!state) return 3;
  if (state.fixing > 0) return 12;
  const base = state.due <= now ? 6 : 1;
  const errorRate = state.wrong / Math.max(1, state.wrong + state.right);
  return base * (1 + 2 * errorRate);
}

/** Какой пример спросить следующим. recent — последние показанные, чтобы не повторяться сразу. */
export function nextFact(
  rng: Rng,
  facts: FactMap,
  numbers: readonly number[],
  recent: readonly string[],
  now: number,
): string {
  const scope = factsOf(numbers);
  const known = scope.filter((k) => facts[k]);
  const fresh = scope.filter((k) => !facts[k]);
  const unstable = known.filter((k) => facts[k].box < 2 || facts[k].fixing > 0).length;
  const room = numbers.length > 0 ? ACTIVE_NEW : Math.max(0, ACTIVE_NEW - unstable);
  const pool = [...known, ...fresh.slice(0, room)];
  const candidates = pool.length ? pool : scope;
  const skip = recent.slice(-Math.min(3, candidates.length - 1));
  const allowed = candidates.length > 1 ? candidates.filter((k) => !skip.includes(k)) : candidates;
  return weightedPick(rng, allowed, (k) => factWeight(facts[k], now));
}

/** Примеры, в которых была ошибка и которые пока не закреплены. */
export const factsToFix = (facts: FactMap): string[] =>
  ALL_FACTS.filter((k) => facts[k] && (facts[k].fixing > 0 || (facts[k].wrong > 0 && !isMastered(facts[k]))));

export function factTask(rng: Rng, key: string): NumberTask {
  const [x, y] = parseFact(key);
  const [a, b] = rng() < 0.5 ? [x, y] : [y, x];
  return {
    kind: 'number',
    exerciseId: 'table',
    level: 1,
    prompt: `${a} × ${b}`,
    answer: String(a * b),
    steps: mulSteps(a, b),
    fact: key,
  };
}

/** Подсказка-приём для числа — на странице изучения. */
export const TABLE_TIPS: Record<number, string> = {
  1: 'Любое число, умноженное на 1, остаётся собой.',
  2: 'Умножить на 2 — сложить число с самим собой.',
  3: 'Удвойте число и прибавьте его ещё раз.',
  4: 'Удвойте число, а потом удвойте результат.',
  5: 'Умножьте на 10 и возьмите половину. Ответ всегда заканчивается на 0 или 5.',
  6: 'Умножьте на 5 и прибавьте число ещё раз.',
  7: 'Разбейте на 5 и 2: 7 × 8 — это 5 × 8 и 2 × 8, то есть 40 + 16.',
  8: 'Удвойте число три раза подряд.',
  9: 'Умножьте на 10 и вычтите число один раз. Сумма цифр ответа — 9.',
  10: 'Допишите к числу ноль.',
};
