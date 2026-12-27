import type { ExerciseProgress } from './adaptive';
import { newEnglish, type EnglishState } from './english/course';
import type { Milestone } from './milestones';
import type { PlacementState } from './placement';
import type { Reading } from './recall';
import type { Mistake } from './review';
import type { CourseLevel } from './english/parse';
import type { FactMap } from './srs';
import type { CategoryId, Level, Task } from './types';
import type { CheckIn } from './wellbeing';

export type Theme = 'system' | 'light' | 'dark';
export const DURATIONS = [10, 15, 20, 25, 30] as const;

export interface Settings {
  theme: Theme;
  sound: boolean;
  /** Показывать время и ограничивать показ в заданиях на память. */
  timer: boolean;
  /** Продолжительность рекомендованной тренировки, минут. */
  minutes: number;
  /** Озвучивать английские слова и давать задания на слух. */
  voice: boolean;
  /** Предлагать отметку самочувствия на главной. */
  checkin: boolean;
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
  /** Экзамен или проверка: примеры таблицы с ошибками, а для test — готовые строки разбора. */
  exam?: { kind: 'exam' | 'check' | 'test'; wrong: string[] };
  /** Пройденный урок английского. */
  lesson?: string;
}

export type Source =
  | { type: 'category'; category: CategoryId }
  | { type: 'exercise'; exerciseId: string }
  | { type: 'mistakes' }
  | { type: 'table'; numbers: number[] }
  | { type: 'table-mistakes' }
  /** Заданный список примеров без подсказок по ходу. */
  | { type: 'table-exam'; kind: 'exam' | 'check'; queue: string[] }
  /** Готовый список заданий. С ошибкой — ещё раз в конце (кроме once); test — без подсказок и повторов. */
  | { type: 'queue'; tasks: Task[]; first: number; test: boolean; once?: boolean; goal?: QueueGoal }
  /** Стартовая проверка: номер лесенки, ступень и итоги пройденных лесенок. */
  | { type: 'placement'; ladder: number; level: Level; results: number[] };

/** Что записать, когда список пройден до конца. */
export type QueueGoal = { type: 'lesson'; id: string } | { type: 'level'; id: CourseLevel };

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
  english: EnglishState;
  readings: Reading[];
  placement: PlacementState;
  milestones: Record<string, Milestone>;
  checkins: CheckIn[];
  /** Когда сохраняли копию и до какого времени не напоминать. */
  backup: { at: number; snoozedUntil: number };
}

export const defaultSettings = (): Settings => ({
  theme: 'system',
  sound: true,
  timer: true,
  minutes: 25,
  voice: true,
  checkin: true,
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
  english: newEnglish(),
  readings: [],
  placement: { status: 'new', results: [] },
  milestones: {},
  checkins: [],
  backup: { at: 0, snoozedUntil: 0 },
});
