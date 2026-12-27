import type { ExerciseProgress } from './adaptive';
import { categoryOf, findExercise } from './catalog';
import { COURSE_WORDS, findLesson, type EnglishState } from './english/course';
import type { Milestone, Solved } from './milestones';
import { LADDERS, type PlacementState } from './placement';
import type { Mistake } from './review';
import { ALL_FACTS, type FactMap } from './srs';
import {
  DURATIONS,
  defaultSettings,
  initialState,
  type ActiveSession,
  type AppState,
  type ExerciseTotals,
  type SessionRecord,
  type Settings,
} from './state';
import type { Level } from './types';

export const STORAGE_KEY = 'brain-function';
export const BROKEN_KEY = 'brain-function:broken';

/** Достаточно методов localStorage — в тестах подставляется простая замена. */
export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

type Raw = Record<string, unknown>;
const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): number | null =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : null;
const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];

function readSettings(raw: unknown): Settings {
  const base = defaultSettings();
  if (!isObject(raw)) return base;
  return {
    theme: raw.theme === 'light' || raw.theme === 'dark' ? raw.theme : 'system',
    sound: typeof raw.sound === 'boolean' ? raw.sound : base.sound,
    timer: typeof raw.timer === 'boolean' ? raw.timer : base.timer,
    minutes: DURATIONS.find((d) => d === raw.minutes) ?? base.minutes,
    voice: typeof raw.voice === 'boolean' ? raw.voice : base.voice,
    checkin: typeof raw.checkin === 'boolean' ? raw.checkin : base.checkin,
  };
}

function readProgress(raw: unknown): Record<string, ExerciseProgress> {
  const out: Record<string, ExerciseProgress> = {};
  if (!isObject(raw)) return out;
  for (const [id, p] of Object.entries(raw)) {
    if (!findExercise(id) || !isObject(p)) continue;
    const level = num(p.level, 1, 5);
    if (level === null) continue;
    out[id] = {
      level: Math.round(level) as Level,
      passed: Math.round(num(p.passed, 0, 5) ?? 0),
      auto: p.auto !== false,
      recent: Array.isArray(p.recent) ? p.recent.filter((x) => typeof x === 'boolean') : [],
    };
  }
  return out;
}

function readFacts(raw: unknown, keys: readonly string[]): FactMap {
  const out: FactMap = {};
  if (!isObject(raw)) return out;
  for (const key of keys) {
    const f = raw[key];
    if (!isObject(f)) continue;
    out[key] = {
      box: Math.round(num(f.box, 0, 5) ?? 0),
      due: num(f.due) ?? 0,
      right: num(f.right) ?? 0,
      wrong: num(f.wrong) ?? 0,
      fixing: Math.round(num(f.fixing, 0, 2) ?? 0),
    };
  }
  return out;
}

function readTotals(raw: unknown): Record<string, ExerciseTotals> {
  const out: Record<string, ExerciseTotals> = {};
  if (!isObject(raw)) return out;
  for (const [id, t] of Object.entries(raw)) {
    if (!categoryOf(id) || !isObject(t)) continue;
    const n = num(t.n, 1);
    const ok = num(t.ok);
    if (n === null || ok === null || ok > n) continue;
    out[id] = { n, ok, ms: num(t.ms) ?? 0, level: num(t.level, 1, 5) ?? 1 };
  }
  return out;
}

function readHistory(raw: unknown): SessionRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .flatMap((r): SessionRecord[] => {
      if (!isObject(r) || typeof r.id !== 'string' || typeof r.title !== 'string') return [];
      const at = num(r.at);
      const items = readTotals(r.items);
      if (at === null || Object.keys(items).length === 0) return [];
      const exam = isObject(r.exam)
        ? { kind: (['check', 'test'] as const).find((k) => k === (r.exam as Raw).kind) ?? ('exam' as const), wrong: strings(r.exam.wrong) }
        : undefined;
      return [
        {
          id: r.id,
          daily: r.daily === true,
          title: r.title,
          at,
          ms: num(r.ms) ?? 0,
          completed: r.completed === true,
          items,
          ...(exam ? { exam } : {}),
          ...(typeof r.lesson === 'string' && findLesson(r.lesson) ? { lesson: r.lesson } : {}),
        },
      ];
    })
    .sort((a, b) => a.at - b.at);
}

/** Сохранённые задания принимаем, только если они целы: готовый ответ или выбор из вариантов. */
function readMistakes(raw: unknown): Mistake[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((m): m is Mistake => {
    if (!isObject(m) || typeof m.key !== 'string' || !isObject(m.task)) return false;
    if (num(m.left, 1, 2) === null || num(m.due) === null) return false;
    const t = m.task;
    if (typeof t.exerciseId !== 'string' || !findExercise(t.exerciseId)) return false;
    if (typeof t.prompt !== 'string' || !Array.isArray(t.steps) || num(t.level, 1, 5) === null) return false;
    if (t.kind === 'number' || t.kind === 'write') return typeof t.answer === 'string';
    return (
      t.kind === 'choice' &&
      Array.isArray(t.options) &&
      t.options.every((o) => isObject(o) && typeof o.label === 'string') &&
      num(t.correct, 0, t.options.length - 1) !== null
    );
  });
}

function readActive(raw: unknown): ActiveSession | null {
  if (!isObject(raw) || !Array.isArray(raw.blocks) || raw.blocks.length === 0) return null;
  const index = num(raw.index, 0, raw.blocks.length - 1);
  const ok =
    typeof raw.id === 'string' &&
    typeof raw.title === 'string' &&
    index !== null &&
    num(raw.startedAt) !== null &&
    raw.blocks.every((b) => isObject(b) && isObject(b.source) && typeof b.title === 'string');
  if (!ok) return null;
  const session = raw as unknown as ActiveSession;
  return {
    ...session,
    phase: raw.phase === 'intro' ? 'intro' : 'task',
    blockMs: num(raw.blockMs) ?? 0,
    totalMs: num(raw.totalMs) ?? 0,
    shown: num(raw.shown) ?? 0,
    task: isObject(raw.task) ? session.task : null,
    answered: raw.answered === true,
    recent: strings(raw.recent),
    items: readTotals(raw.items),
    wrongFacts: strings(raw.wrongFacts),
  };
}

/** Список объектов: непригодные элементы пропускаются. */
const list = <T>(raw: unknown, read: (item: Raw) => T | null): T[] =>
  Array.isArray(raw) ? raw.flatMap((x) => (isObject(x) ? (read(x) ?? []) : [])) : [];

function readEnglish(raw: unknown): EnglishState {
  const lessons: EnglishState['lessons'] = {};
  if (!isObject(raw)) return { lessons, words: {} };
  for (const [id, l] of Object.entries(isObject(raw.lessons) ? raw.lessons : {})) {
    if (!findLesson(id) || !isObject(l)) continue;
    const best = num(l.best, 0, 1);
    if (best !== null) lessons[id] = { best, at: num(l.at) ?? 0 };
  }
  return { lessons, words: readFacts(raw.words, COURSE_WORDS.map((w) => w.en)) };
}

function readPlacement(raw: unknown): PlacementState {
  if (!isObject(raw)) return { status: 'new', results: [] };
  const results = Array.isArray(raw.results) ? raw.results.flatMap((n) => num(n, 0, 5) ?? []) : [];
  if (raw.status === 'done' && results.length === LADDERS.length) return { status: 'done', results };
  return { status: raw.status === 'dismissed' ? 'dismissed' : 'new', results: [] };
}

function readMilestones(raw: unknown): Record<string, Milestone> {
  const solved = (s: unknown): Solved | null => {
    if (!isObject(s) || typeof s.text !== 'string') return null;
    const [level, at] = [num(s.level, 1, 5), num(s.at)];
    return level !== null && at !== null ? { text: s.text, level, at } : null;
  };
  const out: Record<string, Milestone> = {};
  for (const [id, m] of Object.entries(isObject(raw) ? raw : {})) {
    if (!findExercise(id) || !isObject(m)) continue;
    const [first, best] = [solved(m.first), solved(m.best)];
    if (first && best) out[id] = { first, best };
  }
  return out;
}

/** Приводит любые данные к корректному состоянию: повреждённые части отбрасываются, целые остаются. */
export function sanitizeState(raw: unknown): AppState {
  if (!isObject(raw)) return initialState();
  return {
    version: 1,
    onboarded: raw.onboarded === true,
    settings: readSettings(raw.settings),
    progress: readProgress(raw.progress),
    facts: readFacts(raw.facts, ALL_FACTS),
    mistakes: readMistakes(raw.mistakes),
    recentTexts: strings(raw.recentTexts),
    history: readHistory(raw.history),
    active: readActive(raw.active),
    english: readEnglish(raw.english),
    readings: list(raw.readings, (r) => {
      const due = num(r.due);
      return typeof r.textId === 'string' && due !== null ? { textId: r.textId, due } : null;
    }),
    placement: readPlacement(raw.placement),
    milestones: readMilestones(raw.milestones),
    checkins: list(raw.checkins, (c) => {
      const [day, sleep, clarity] = [num(c.day), num(c.sleep, 1, 5), num(c.clarity, 1, 5)];
      return day !== null && sleep !== null && clarity !== null ? { day, sleep, clarity } : null;
    }),
    backup: isObject(raw.backup)
      ? { at: num(raw.backup.at) ?? 0, snoozedUntil: num(raw.backup.snoozedUntil) ?? 0 }
      : { at: 0, snoozedUntil: 0 },
  };
}

export function loadState(store: Store): AppState {
  let text: string | null = null;
  try {
    text = store.getItem(STORAGE_KEY);
    return text ? sanitizeState(JSON.parse(text)) : initialState();
  } catch {
    // Данные не читаются: сохраняем копию, чтобы их можно было спасти, и начинаем заново
    try {
      if (text) store.setItem(BROKEN_KEY, text);
    } catch {
      /* хранилище недоступно — работаем без сохранения */
    }
    return initialState();
  }
}

/** Возвращает false, если сохранить не удалось (нет места или хранилище запрещено). */
export function saveState(store: Store, state: AppState): boolean {
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function exportState(state: AppState, now: number): string {
  return JSON.stringify(
    {
      app: 'brain-function',
      version: 1,
      exportedAt: new Date(now).toISOString(),
      state: { ...state, active: null },
    },
    null,
    2,
  );
}

/** Бросает ошибку с понятным текстом, если файл не подходит. */
export function importState(text: string): AppState {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('Файл не читается: это не JSON.');
  }
  if (!isObject(raw) || raw.app !== 'brain-function' || !isObject(raw.state)) {
    throw new Error('Это не файл прогресса Brain Function.');
  }
  if (raw.version !== 1) throw new Error('Файл создан в другой версии приложения.');
  return { ...sanitizeState(raw.state), onboarded: true, active: null };
}
