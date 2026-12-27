import { TEXTS } from './content/texts';
import { textTask } from './generators/reading';
import type { Rng } from './rng';
import { startOfDay } from './stats';
import type { TextTask } from './types';

/** Прочитанный текст, о котором приложение спросит на следующий день. */
export interface Reading {
  textId: string;
  due: number;
}
const KEEP_DAYS = 7;

export const addReading = (list: readonly Reading[], textId: string, now: number): Reading[] => [
  ...list.filter((r) => r.textId !== textId && startOfDay(r.due, KEEP_DAYS) > now),
  { textId, due: startOfDay(now, 1) },
];

/** Тексты, о которых пора спросить. Через неделю вопрос снимается сам: долгов быть не должно. */
export const dueReadings = (list: readonly Reading[], now: number): Reading[] =>
  list.filter((r) => r.due <= now && startOfDay(r.due, KEEP_DAYS) > now && TEXTS.some((t) => t.id === r.textId));

export const recallTasks = (rng: Rng, list: readonly Reading[], now: number, limit = 2): TextTask[] =>
  dueReadings(list, now)
    .slice(-limit)
    .map((r) => ({
      ...textTask(TEXTS.find((t) => t.id === r.textId)!, rng),
      exerciseId: 'read-recall',
      recall: true,
      steps: ['Перечитайте текст и отметьте, какая деталь ушла первой. Завтра можно попробовать снова с другим текстом.'],
    }));
