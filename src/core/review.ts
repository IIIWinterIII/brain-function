import type { Task } from './types';

/** Задание, в котором была ошибка: возвращается, пока не будет решено верно дважды в разные дни. */
export interface Mistake {
  key: string;
  task: Task;
  /** Сколько верных ответов осталось. */
  left: number;
  /** Раньше этого времени не показывать. */
  due: number;
}

const DAY = 24 * 60 * 60 * 1000;
export const MAX_MISTAKES = 60;

/** Одно и то же задание узнаём по упражнению и условию. */
export function taskKey(task: Task): string {
  return `${task.exerciseId}|${task.prompt}`;
}

export function updateMistakes(
  list: readonly Mistake[],
  task: Task,
  correct: boolean,
  now: number,
): Mistake[] {
  const key = taskKey(task);
  const known = list.find((m) => m.key === key);
  const rest = list.filter((m) => m.key !== key);
  if (!correct) {
    // При переполнении уходят самые старые
    return [...rest, { key, task, left: 2, due: now }].slice(-MAX_MISTAKES);
  }
  if (!known) return [...list];
  return known.left <= 1 ? rest : [...rest, { ...known, left: known.left - 1, due: now + DAY }];
}

export const dueMistakes = (list: readonly Mistake[], now: number): Mistake[] =>
  list.filter((m) => m.due <= now);
