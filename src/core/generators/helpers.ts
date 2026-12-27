import type { Rng } from '../rng';
import type { CategoryId, ChoiceOption, Exercise, Level, NumberTask } from '../types';
import { shuffle } from '../rng';

export type NumberDraft = Omit<NumberTask, 'kind' | 'exerciseId' | 'level' | 'answer'> & {
  answer: number | string;
};
export type Five<T> = readonly [T, T, T, T, T];

interface NumberExerciseConfig
  extends Omit<Exercise, 'generate' | 'category' | 'window' | 'repeatMistakes'> {
  window?: number;
  levels: Five<(rng: Rng) => NumberDraft>;
}

/** Упражнение с числовым ответом: по одному генератору на уровень. */
export function numberExercise(
  category: CategoryId,
  { levels, window = 8, ...info }: NumberExerciseConfig,
): Exercise {
  return {
    ...info,
    category,
    window,
    repeatMistakes: true,
    generate: (rng, level) => {
      const draft = levels[level - 1](rng);
      return {
        ...draft,
        answer: String(draft.answer),
        kind: 'number',
        exerciseId: info.id,
        level,
      };
    },
  };
}

export function byLevel<T>(level: Level, values: Five<T>): T {
  return values[level - 1];
}

/** Перемешивает варианты и возвращает новое место правильного (в исходном списке он первый). */
export function shuffleOptions(
  rng: Rng,
  options: readonly ChoiceOption[],
): { options: ChoiceOption[]; correct: number } {
  const mixed = shuffle(rng, options);
  return { options: mixed, correct: mixed.indexOf(options[0]) };
}
