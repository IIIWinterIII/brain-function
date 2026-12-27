import { attentionExercises } from './generators/attention';
import { logicExercises } from './generators/logic';
import { memoryExercises } from './generators/memory';
import { mentalExercises } from './generators/mental';
import { readingExercises } from './generators/reading';
import { writtenExercises } from './generators/written';
import type { Category, CategoryId, Exercise } from './types';

export const CATEGORIES: readonly Category[] = [
  { id: 'mental', title: 'Устный счёт', description: 'Сложение, вычитание, умножение, деление' },
  { id: 'table', title: 'Таблица умножения', description: 'Изучение, карточки, экзамен' },
  { id: 'written', title: 'Письменная математика', description: 'Решаете на бумаге, вводите ответ' },
  { id: 'memory', title: 'Память', description: 'Числа, слова, расположение, тексты' },
  { id: 'attention', title: 'Концентрация', description: 'Поиск, отличия, переключение' },
  { id: 'logic', title: 'Логика', description: 'Ряды, закономерности, дедукция' },
  { id: 'reading', title: 'Чтение и понимание', description: 'Тексты с вопросами и пересказом' },
];

export const EXERCISES: readonly Exercise[] = [
  ...mentalExercises,
  ...writtenExercises,
  ...memoryExercises,
  ...attentionExercises,
  ...logicExercises,
  ...readingExercises,
];

const byId = new Map(EXERCISES.map((e) => [e.id, e]));

/** Упражнение по коду. Таблица умножения живёт отдельно и сюда не входит. */
export const findExercise = (id: string): Exercise | undefined => byId.get(id);

export const exercisesOf = (category: CategoryId): Exercise[] =>
  EXERCISES.filter((e) => e.category === category);

export const findCategory = (id: string): Category | undefined =>
  CATEGORIES.find((c) => c.id === id);

export const categoryTitle = (id: CategoryId): string => findCategory(id)?.title ?? id;

/** Категория по коду упражнения; у таблицы умножения код упражнения — «table». */
export const categoryOf = (exerciseId: string): CategoryId | undefined =>
  exerciseId === 'table' ? 'table' : byId.get(exerciseId)?.category;

export const exerciseTitle = (exerciseId: string): string =>
  exerciseId === 'table' ? 'Таблица умножения' : (byId.get(exerciseId)?.title ?? exerciseId);
