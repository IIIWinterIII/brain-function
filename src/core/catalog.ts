import { attentionExercises } from './generators/attention';
import { lifeExercises } from './generators/life';
import { logicExercises } from './generators/logic';
import { memoryExercises } from './generators/memory';
import { mentalExercises } from './generators/mental';
import { readingExercises } from './generators/reading';
import { speechExercises } from './generators/speech';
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
  { id: 'speech', title: 'Речь', description: 'Слова, связные ответы, главная мысль' },
  { id: 'life', title: 'Жизненные задачи', description: 'Сдача, скидки, время в пути, планы' },
  { id: 'english', title: 'Английский', description: 'Курс с нуля до среднего уровня' },
];

export const EXERCISES: readonly Exercise[] = [
  ...mentalExercises,
  ...writtenExercises,
  ...memoryExercises,
  ...attentionExercises,
  ...logicExercises,
  ...readingExercises,
  ...speechExercises,
  ...lifeExercises,
];

const byId = new Map(EXERCISES.map((e) => [e.id, e]));

/** Упражнение по коду. Таблица умножения и английский живут отдельно и сюда не входят. */
export const findExercise = (id: string): Exercise | undefined => byId.get(id);

export const exercisesOf = (category: CategoryId): Exercise[] =>
  EXERCISES.filter((e) => e.category === category);

export const findCategory = (id: string): Category | undefined =>
  CATEGORIES.find((c) => c.id === id);

export const categoryTitle = (id: CategoryId): string => findCategory(id)?.title ?? id;

/** Занятия, которых нет в списке упражнений: у них свои экраны. */
const SPECIAL: Record<string, { category: CategoryId; title: string }> = {
  table: { category: 'table', title: 'Таблица умножения' },
  english: { category: 'english', title: 'Английский' },
  'read-recall': { category: 'reading', title: 'Вспомнить прочитанное' },
};

/** Категория по коду упражнения. */
export const categoryOf = (exerciseId: string): CategoryId | undefined =>
  SPECIAL[exerciseId]?.category ?? byId.get(exerciseId)?.category;

export const exerciseTitle = (exerciseId: string): string =>
  SPECIAL[exerciseId]?.title ?? byId.get(exerciseId)?.title ?? exerciseId;
