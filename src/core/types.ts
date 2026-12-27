import type { Rng } from './rng';

export type Level = 1 | 2 | 3 | 4 | 5;
export const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
export const LEVEL_NAMES: Record<Level, string> = {
  1: 'Начальный',
  2: 'Лёгкий',
  3: 'Средний',
  4: 'Продвинутый',
  5: 'Сложный',
};

export type CategoryId =
  | 'mental'
  | 'table'
  | 'written'
  | 'memory'
  | 'attention'
  | 'logic'
  | 'reading'
  | 'speech'
  | 'life'
  | 'english';

/** Небольшой рисунок из клеток: закрашенные клетки — true. */
export interface Figure {
  cols: number;
  cells: boolean[];
}

export interface ChoiceOption {
  label: string;
  figure?: Figure;
}

interface TaskBase {
  exerciseId: string;
  level: Level;
  /** Условие задания. Из условия и вида складывается «личность» задания для повторения ошибок. */
  prompt: string;
  /** Решение по шагам — показывается после ошибки. */
  steps: string[];
}

/** Ответ — число или дробь. */
export interface NumberTask extends TaskBase {
  kind: 'number';
  answer: string;
  /** Запись столбиком. */
  column?: { top: string; bottom: string; op: '+' | '−' | '×' };
  /** Разрешить ввод дроби (появляется клавиша «/»). */
  fraction?: boolean;
  /** Подпись единицы измерения после поля ответа. */
  unit?: string;
  /** Для таблицы умножения: ключ примера, например 6x7. */
  fact?: string;
}

export interface ChoiceTask extends TaskBase {
  kind: 'choice';
  figure?: Figure;
  /** Крупный ряд символов над вариантами. */
  row?: string[];
  options: ChoiceOption[];
  correct: number;
  /** Английский текст, который нужно прослушать. */
  speak?: string;
  /** Английское слово, которое проверяет задание (для интервального повторения). */
  word?: string;
}

/** Показать последовательность, скрыть, попросить воспроизвести. */
export interface RecallTask extends TaskBase {
  kind: 'recall';
  items: string[];
  /** Что нужно ввести (для обратного порядка отличается от items). */
  answer: string[];
  pad: string[];
  mode: 'together' | 'one-by-one';
  showMs: number;
}

/** Запомнить, где лежали предметы. */
export interface PlacesTask extends TaskBase {
  kind: 'places';
  cols: number;
  size: number;
  objects: { symbol: string; cell: number }[];
  showMs: number;
}

export interface WordsTask extends TaskBase {
  kind: 'words';
  words: string[];
  /** Список для узнавания; если его нет — слова нужно вспомнить и напечатать. */
  pool?: string[];
  showMs: number;
  delayMs: number;
}

/** Отметить нужные клетки. */
export interface CellsTask extends TaskBase {
  kind: 'cells';
  cols: number;
  cells: string[];
  correct: number[];
  /** Образец для сравнения (поиск отличий). */
  reference?: string[];
}

/** Поток знаков: нажимать только на нужные. */
export interface StreamTask extends TaskBase {
  kind: 'stream';
  items: string[];
  targets: number[];
  stepMs: number;
}

/** Серия быстрых вопросов с меняющимся правилом. */
export interface SwitchTask extends TaskBase {
  kind: 'switch';
  items: { rule: string; value: string; yes: boolean }[];
}

export type QuestionType = 'fact' | 'main' | 'order' | 'inference' | 'meaning';
export const QUESTION_TYPE_NAMES: Record<QuestionType, string> = {
  fact: 'Факт',
  main: 'Главная мысль',
  order: 'Порядок событий',
  inference: 'Вывод',
  meaning: 'Понимание смысла',
};

export interface TextQuestion {
  type: QuestionType;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface TextTask extends TaskBase {
  kind: 'text';
  /** Ключ текста, чтобы не показывать один и тот же подряд. */
  textId: string;
  paragraphs: string[];
  questions: TextQuestion[];
  /** Опорные пункты для самостоятельного пересказа. */
  keyPoints?: string[];
  /** Вопросы по тексту, прочитанному раньше: сам текст заранее не показывается. */
  recall?: boolean;
  /** Английский текст: его можно прослушать. */
  english?: boolean;
}

/** Напечатать слово или короткую фразу. */
export interface WriteTask extends TaskBase {
  kind: 'write';
  lang: 'ru' | 'en';
  answer: string;
  /** Другие верные варианты. */
  alt?: string[];
  /** Подсказка под условием, например первая буква. */
  hint?: string;
  speak?: string;
  word?: string;
}

/** Собрать предложение из слов. */
export interface OrderTask extends TaskBase {
  kind: 'order';
  words: string[];
  /** Все верные варианты; первый показывается в разборе. */
  answers: string[];
}

/** Назвать как можно больше слов. */
export interface FluencyTask extends TaskBase {
  kind: 'fluency';
  /** Слова должны начинаться на эту букву. */
  letter?: string;
  target: number;
  limitMs: number;
}

/** Ответ своими словами, письменно или вслух. Оценивает себя сам пользователь по пунктам. */
export interface OpenTask extends TaskBase {
  kind: 'open';
  body?: string;
  /** Слово, которое нельзя называть. */
  forbidden?: string;
  criteria: string[];
  sample: string;
}

export type Task =
  | NumberTask
  | ChoiceTask
  | RecallTask
  | PlacesTask
  | WordsTask
  | CellsTask
  | StreamTask
  | SwitchTask
  | TextTask
  | WriteTask
  | OrderTask
  | FluencyTask
  | OpenTask;

export interface GenerateContext {
  /** Недавно показанные тексты (сначала старые). */
  recentTexts?: readonly string[];
}

export interface Exercise {
  id: string;
  category: CategoryId;
  title: string;
  description: string;
  /** Как выполнять и как думать — короткие советы. */
  howTo: string[];
  /** Разобранный пример. */
  example: { question: string; solution: string[] };
  /** Сколько ответов подряд оценивается при смене сложности. */
  window: number;
  /** Возвращать ли задание на повторение дословно после ошибки. */
  repeatMistakes: boolean;
  generate: (rng: Rng, level: Level, ctx?: GenerateContext) => Task;
}

export interface Category {
  id: CategoryId;
  title: string;
  description: string;
}

/** Результат одного задания: доля верного от 0 до 1. */
export interface Outcome {
  score: number;
  correct: boolean;
  timeMs: number;
}
