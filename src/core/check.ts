import { parseNumber } from './math';
import { normalizeEnglish } from './english/normalize';
import type {
  CellsTask, FluencyTask, OrderTask, PlacesTask, RecallTask, StreamTask, WordsTask, WriteTask,
} from './types';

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

export function checkWrite(task: WriteTask, input: string): Mark {
  const same = task.lang === 'en' ? normalizeEnglish : normalizeWord;
  const given = same(input);
  return mark([task.answer, ...(task.alt ?? [])].some((a) => same(a) === given) ? 1 : 0);
}

export function checkOrder(task: OrderTask, words: readonly string[]): Mark {
  const given = normalizeEnglish(words.join(' '));
  return mark(task.answers.some((a) => normalizeEnglish(a) === given) ? 1 : 0);
}

/** Разные слова, а если задана буква — только на неё. Существует ли слово, приложение не проверяет. */
export function validWords(task: FluencyTask, words: readonly string[]): string[] {
  const unique = [...new Set(words.map(normalizeWord))].filter((w) => w.length > 1);
  const { letter } = task;
  return letter ? unique.filter((w) => w.startsWith(normalizeWord(letter))) : unique;
}
export const checkFluency = (task: FluencyTask, words: readonly string[]): Mark =>
  mark(validWords(task, words).length / task.target, GOOD_SCORE);

/** Самооценка по пунктам: достаточно двух третей. */
export const checkOpen = (done: number, total: number): Mark => mark(done / total, 0.66);

/** Начало слова без окончания: «лампа» → «ламп», чтобы заметить и «лампой». */
export function mentions(text: string, word: string): boolean {
  const stem = normalizeWord(word).slice(0, Math.max(3, word.length - 2));
  return normalizeWord(text).split(/[^а-я]+/).some((w) => w.startsWith(stem));
}

/** Серия вопросов: доля верных. */
export function checkSeries(answers: readonly boolean[]): Mark {
  return mark(answers.filter(Boolean).length / answers.length, GOOD_SCORE);
}
