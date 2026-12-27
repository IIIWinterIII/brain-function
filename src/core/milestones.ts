import type { Task } from './types';

/** Верно решённое задание — чтобы показать, что получалось раньше и что получается теперь. */
export interface Solved {
  text: string;
  level: number;
  at: number;
}
export interface Milestone {
  first: Solved;
  best: Solved;
}

function textOf(task: Task): string | null {
  if (task.kind === 'number' && !task.fact && task.prompt.length <= 60) return task.prompt;
  if (task.kind === 'recall') return `ряд из ${task.answer.length}: ${task.answer.join(' ')}`;
  return null;
}

/** Первое верное задание не меняется, последнее — самое свежее из самых трудных. */
export function updateMilestones(
  all: Record<string, Milestone>,
  task: Task,
  correct: boolean,
  now: number,
): Record<string, Milestone> {
  const text = correct ? textOf(task) : null;
  if (!text) return all;
  const solved: Solved = { text, level: task.level, at: now };
  const prev = all[task.exerciseId];
  if (prev && prev.best.level > task.level) return all;
  return { ...all, [task.exerciseId]: { first: prev?.first ?? solved, best: solved } };
}

/** Упражнения, где задания стали труднее: сначала самые заметные сдвиги. */
export const growth = (all: Record<string, Milestone>, limit = 5) =>
  Object.entries(all)
    .filter(([, m]) => m.best.level > m.first.level)
    .sort(([, a], [, b]) => b.best.level - b.first.level - (a.best.level - a.first.level) || b.best.at - a.best.at)
    .slice(0, limit)
    .map(([id, m]) => ({ id, ...m }));
