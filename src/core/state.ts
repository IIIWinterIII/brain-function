import type { ExerciseProgress } from './adaptive';
import type { Mistake } from './review';
import type { FactMap } from './srs';
import type { CategoryId, Task } from './types';

export type Theme = 'system' | 'light' | 'dark';
export const DURATIONS = [10, 15, 20, 25, 30] as const;

export interface Settings {
  theme: Theme;
  sound: boolean;
  /** Показывать время и ограничивать показ в заданиях на память. */
  timer: boolean;
  /** Продолжительность рекомендованной тренировки, минут. */
  minutes: number;
}

export interface ExerciseTotals {
  /** Заданий. */
  n: number;
  /** Верных. */
  ok: number;
  /** Суммарное время ответов. */
  ms: number;
  /** Уровень, на котором выполнено последнее задание. */
  level: number;
}

export interface SessionRecord {
  id: string;
  daily: boolean;
  title: string;
  at: number;
  ms: number;
  /** Дошли до конца или завершили раньше. */
  completed: boolean;
  items: Record<string, ExerciseTotals>;
  /** Если это экзамен или проверка таблицы — примеры с ошибками. */
  exam?: { kind: 'exam' | 'check'; wrong: string[] };
}

export type Source =
  | { type: 'category'; category: CategoryId }
  | { type: 'exercise'; exerciseId: string }
  | { type: 'mistakes' }
  | { type: 'table'; numbers: number[] }
  | { type: 'table-mistakes' }
  /** Заданный список примеров без подсказок по ходу. */
  | { type: 'table-exam'; kind: 'exam' | 'check'; queue: string[] };

export interface Block {
  title: string;
  source: Source;
  /** Длительность части; null — пока есть задания или пока пользователь не закончит. */
  minutes: number | null;
}

export interface ActiveSession {
  id: string;
  daily: boolean;
  title: string;
  startedAt: number;
  blocks: Block[];
  index: number;
  /** intro — экран перед частью, task — задание на экране. */
  phase: 'intro' | 'task';
  blockMs: number;
  totalMs: number;
  /** Заданий показано в этой части. */
  shown: number;
  task: Task | null;
  /** На это задание уже дан ответ (после перезагрузки показываем следующее). */
  answered: boolean;
  recent: string[];
  items: Record<string, ExerciseTotals>;
  wrongFacts: string[];
}

export interface AppState {
  version: 1;
  onboarded: boolean;
  settings: Settings;
  progress: Record<string, ExerciseProgress>;
  facts: FactMap;
  mistakes: Mistake[];
  recentTexts: string[];
  history: SessionRecord[];
  active: ActiveSession | null;
}

export const defaultSettings = (): Settings => ({
  theme: 'system',
  sound: true,
  timer: true,
  minutes: 25,
});

export const initialState = (): AppState => ({
  version: 1,
  onboarded: false,
  settings: defaultSettings(),
  progress: {},
  facts: {},
  mistakes: [],
  recentTexts: [],
  history: [],
  active: null,
});
