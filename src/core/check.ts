import { parseNumber } from './math';
import type { CellsTask, PlacesTask, RecallTask, StreamTask, WordsTask } from './types';

export interface Mark {
  score: number;
  correct: boolean;
}

/**
 * В заданиях из многих частей (слова, поиск, вопросы к тексту) засчитывается хороший, а не только
 * безупречный результат: вспомнить 5 слов из 6 — успех. Числа, выбор и ряды проверяются строго.
 */
export const GOOD_SCORE = 0.8;
const STRICT = 0.999;

const mark = (score: number, enough = STRICT): Mark => ({
  score: Math.max(0, Math.min(1, score)),
  correct: score >= enough,
});

/** Числа и дроби сравниваются по значению: 6/4 и 3/2 — одно и то же. */
export function checkNumber(answer: string, input: string): Mark {
  const a = parseNumber(answer);
  const b = parseNumber(input);
  return mark(a && b && a[0] * b[1] === b[0] * a[1] ? 1 : 0);
}

export function checkChoice(correct: number, chosen: number): Mark {
  return mark(correct === chosen ? 1 : 0);
}

export function checkRecall(task: RecallTask, input: readonly string[]): Mark {
  const hits = task.answer.filter((item, i) => input[i] === item).length;
  return mark(hits / task.answer.length);
}

/** placed[i] — клетка, куда поставлен i-й предмет. */
export function checkPlaces(task: PlacesTask, placed: readonly number[]): Mark {
  const hits = task.objects.filter((o, i) => placed[i] === o.cell).length;
  return mark(hits / task.objects.length);
}

/** Лишние отметки вычитаются, чтобы нельзя было просто отметить всё подряд. */
export function checkSelection(correct: readonly number[], selected: readonly number[]): Mark {
  const chosen = new Set(selected);
  const right = new Set(correct);
  const hits = [...chosen].filter((i) => right.has(i)).length;
  const extra = chosen.size - hits;
  return mark((hits - extra) / right.size, GOOD_SCORE);
}

export const checkCells = (task: CellsTask, selected: readonly number[]) =>
  checkSelection(task.correct, selected);
export const checkStream = (task: StreamTask, pressed: readonly number[]) =>
  checkSelection(task.targets, pressed);

export function normalizeWord(word: string): string {
  return word.trim().toLowerCase().replaceAll('ё', 'е');
}

export function checkWords(task: WordsTask, given: readonly string[]): Mark {
  const right = new Set(task.words.map(normalizeWord));
  const answer = new Set(given.map(normalizeWord).filter(Boolean));
  const hits = [...answer].filter((w) => right.has(w)).length;
  // При узнавании из списка лишние слова вычитаются, при свободном вспоминании — нет
  const extra = task.pool ? answer.size - hits : 0;
  return mark((hits - extra) / right.size, GOOD_SCORE);
}

/** Серия вопросов: доля верных. */
export function checkSeries(answers: readonly boolean[]): Mark {
  return mark(answers.filter(Boolean).length / answers.length, GOOD_SCORE);
}
