import type { Level } from './types';

export interface ExerciseProgress {
  level: Level;
  /** Самый высокий уровень, пройденный стабильно (0 — пока ни одного). Никогда не уменьшается. */
  passed: number;
  /** Подбирать сложность автоматически. false — уровень выбран вручную. */
  auto: boolean;
  /** Последние ответы на текущем уровне: true — верно. */
  recent: boolean[];
}
export type LevelChange = 'up' | 'down' | 'passed' | null;

export const newProgress = (): ExerciseProgress => ({ level: 1, passed: 0, auto: true, recent: [] });

/** Доступны все пройденные уровни, текущий и ещё один вперёд — попробовать. */
export const unlockedLevel = (p: ExerciseProgress): Level =>
  Math.min(5, Math.max(p.passed + 2, p.level)) as Level;

/**
 * Меняет сложность по последним ответам, не больше чем на одну ступень за раз.
 * Повышение — когда в окне не меньше 80% верных ответов, понижение — после трёх промахов из четырёх.
 * После перехода окно очищается: на новом уровне есть время освоиться.
 */
export function updateProgress(
  prev: ExerciseProgress,
  correct: boolean,
  window: number,
): { progress: ExerciseProgress; change: LevelChange } {
  const recent = [...prev.recent, correct].slice(-window);
  const good = recent.filter(Boolean).length;
  const stable = recent.length >= window && good >= Math.ceil(window * 0.8);
  if (stable) {
    const passed = Math.max(prev.passed, prev.level);
    const isNew = passed > prev.passed;
    if (prev.auto && prev.level < 5) {
      return {
        progress: { ...prev, level: (prev.level + 1) as Level, passed, recent: [] },
        change: 'up',
      };
    }
    return { progress: { ...prev, passed, recent }, change: isNew ? 'passed' : null };
  }
  const misses = recent.slice(-4).filter((ok) => !ok).length;
  if (prev.auto && misses >= 3 && prev.level > 1) {
    return {
      progress: { ...prev, level: (prev.level - 1) as Level, recent: [] },
      change: 'down',
    };
  }
  return { progress: { ...prev, recent }, change: null };
}

/** Ручной выбор уровня; null — вернуть автоматический подбор. */
export function chooseLevel(prev: ExerciseProgress, level: Level | null): ExerciseProgress {
  if (level === null) return { ...prev, auto: true };
  const allowed = Math.min(level, unlockedLevel(prev)) as Level;
  return { ...prev, auto: false, level: allowed, recent: allowed === prev.level ? prev.recent : [] };
}
