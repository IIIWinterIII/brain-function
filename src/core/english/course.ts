import { answerFact, isMastered, type FactMap } from '../srs';
import { sample, shuffle, type Rng } from '../rng';
import type { ChoiceTask, Level, OrderTask, Task, TextTask, WriteTask } from '../types';
import { shuffleOptions } from '../generators/helpers';
import { A1 } from './a1';
import { A2 } from './a2';
import { B1 } from './b1';
import { parseLesson, type CourseLevel, type Lesson } from './parse';
import { IRREGULAR } from './verbs';

export const COURSE_LEVELS: readonly { id: CourseLevel; title: string; text: string }[] = [
  { id: 'A1', title: 'A1. Начальный', text: 'Первые фразы, настоящее время, простой рассказ о себе' },
  { id: 'A2', title: 'A2. Базовый', text: 'Прошлое и будущее, сравнения, советы, город' },
  { id: 'B1', title: 'B1. Средний', text: 'Условия, пассив, косвенная речь, аргументы' },
];

export const LESSONS: readonly Lesson[] = [
  ...A1.map((l) => parseLesson(l, 'A1')),
  ...A2.map((l) => parseLesson(l, 'A2')),
  ...B1.map((l) => parseLesson(l, 'B1')),
];
const byId = new Map(LESSONS.map((l) => [l.id, l]));
export const findLesson = (id: string): Lesson | undefined => byId.get(id);
export const lessonsOf = (level: CourseLevel): Lesson[] => LESSONS.filter((l) => l.level === level);

export interface CourseWord {
  en: string;
  ru: string;
  lesson: string;
}
/** Все слова курса. Слово, которое встречается в нескольких уроках, учится один раз. */
export const COURSE_WORDS: readonly CourseWord[] = [
  ...new Map(
    LESSONS.flatMap((l) => l.words.map((w) => ({ ...w, lesson: l.id })))
      .reverse()
      .map((w) => [w.en, w]),
  ).values(),
].reverse();
const wordByEn = new Map(COURSE_WORDS.map((w) => [w.en, w]));
export const findWord = (en: string): CourseWord | undefined => wordByEn.get(en);

export interface EnglishState {
  /** Лучший результат урока (доля верных) и когда он пройден последний раз. */
  lessons: Record<string, { best: number; at: number }>;
  /** Слова на интервальном повторении. */
  words: FactMap;
}
export const newEnglish = (): EnglishState => ({ lessons: {}, words: {} });
/** Урок считается пройденным с 70% верных. */
export const LESSON_PASS = 0.7;
export const isPassed = (state: EnglishState, id: string): boolean => (state.lessons[id]?.best ?? 0) >= LESSON_PASS;
export const nextLesson = (state: EnglishState): Lesson | undefined => LESSONS.find((l) => !isPassed(state, l.id));

export const answerWord = (state: EnglishState, word: string, correct: boolean, now: number): EnglishState => ({
  ...state,
  words: { ...state.words, [word]: answerFact(state.words[word], correct, now) },
});
export const learnedWords = (state: EnglishState): number =>
  Object.values(state.words).filter((w) => isMastered(w)).length;
/** Слова, которые пора повторить: сначала те, где была ошибка. */
export const dueWords = (state: EnglishState, now: number): CourseWord[] =>
  COURSE_WORDS.filter((w) => state.words[w.en] && state.words[w.en].due <= now).sort(
    (a, b) => state.words[b.en].fixing - state.words[a.en].fixing || state.words[a.en].due - state.words[b.en].due,
  );

/* ---------- Задания ---------- */

const LEVEL_NUMBER: Record<CourseLevel, Level> = { A1: 1, A2: 2, B1: 3 };
const base = (level: Level) => ({ exerciseId: 'english', level });

/** Неверные варианты — другие слова того же урока. */
function distractors(rng: Rng, word: CourseWord, field: 'en' | 'ru'): string[] {
  const pool = findLesson(word.lesson)!.words.filter((w) => w.en !== word.en && w.ru !== word.ru);
  return sample(rng, pool, 3).map((w) => w[field]);
}

function wordChoice(rng: Rng, word: CourseWord, level: Level, toEnglish: boolean, audio: boolean): ChoiceTask {
  const field = toEnglish ? 'en' : 'ru';
  return {
    ...base(level),
    kind: 'choice',
    prompt: toEnglish ? `Как по-английски «${word.ru}»?` : `Что значит «${word.en}»?`,
    ...shuffleOptions(rng, [word[field], ...distractors(rng, word, field)].map((label) => ({ label }))),
    ...(audio && !toEnglish ? { speak: word.en } : {}),
    word: word.en,
    steps: [`${word.en} — ${word.ru}.`, 'Произнесите слово вслух и придумайте с ним короткую фразу.'],
  };
}

/** Подсказка: первая буква и длина каждого слова. */
export const letterHint = (text: string): string =>
  text
    .split(' ')
    .map((w) => w[0] + w.slice(1).replace(/[a-z]/gi, '·'))
    .join(' ');

function wordWrite(word: CourseWord, level: Level): WriteTask {
  return {
    ...base(level),
    kind: 'write',
    lang: 'en',
    prompt: `Напишите по-английски: ${word.ru}`,
    answer: word.en,
    hint: letterHint(word.en),
    word: word.en,
    steps: [`${word.ru} — ${word.en}.`, 'Перепишите слово один раз на бумаге, проговаривая его.'],
  };
}

const dictation = (text: string, ru: string, level: Level): WriteTask => ({
  ...base(level),
  kind: 'write',
  lang: 'en',
  prompt: 'Послушайте и напишите',
  answer: text,
  speak: text,
  steps: [`${text} — ${ru}`, 'Послушайте ещё раз, глядя на текст.'],
});

/** Подставляет ответ: «I ___ it» + «'ll carry» → «I'll carry it»; прочерк значит «ничего». */
export function fillGap(text: string, answer: string): string {
  if (answer === '—') return text.replace('___ ', '');
  return answer.startsWith("'") ? text.replace(' ___', answer) : text.replace('___', answer);
}

const gapTask = (rng: Rng, gap: Lesson['gaps'][number], level: Level): ChoiceTask => ({
  ...base(level),
  kind: 'choice',
  prompt: gap.text,
  ...shuffleOptions(rng, gap.options.map((label) => ({ label }))),
  steps: [gap.why, `Целиком: ${fillGap(gap.text, gap.options[0])}`],
});

/** Слова предложения вперемешку, для трудных уровней — с одним лишним. */
function orderTask(rng: Rng, phrase: Lesson['say'][number], lesson: Lesson): OrderTask {
  const clean = (text: string) => text.replace(/[.,!?]/g, '').split(' ');
  const words = clean(phrase.answers[0]);
  const lower = words.map((w, i) => (i === 0 && !/^(I|I'm)$/.test(w) && !isName(w) ? w.toLowerCase() : w));
  const extra =
    lesson.level === 'A1'
      ? []
      : sample(rng, ['is', 'do', 'was', 'did', 'of', 'does'].filter((w) => !lower.includes(w)), 1);
  return {
    ...base(LEVEL_NUMBER[lesson.level]),
    kind: 'order',
    prompt: phrase.ru,
    words: shuffle(rng, [...lower, ...extra]),
    answers: phrase.answers.flatMap(variants),
    steps: [phrase.answers[0], 'Прочитайте предложение вслух два раза.'],
  };
}
const TIME = 'yesterday|today|tomorrow|tonight|now|last night|last week|this week|next month|every day';
/** Те же слова в другом законном порядке: время или условие можно вынести вперёд и обратно. */
export function variants(text: string): string[] {
  const out = [text];
  const body = text.replace(/[.!]$/, '');
  if (body.endsWith('?')) return out;
  const time = new RegExp(`^(.+) (${TIME}|two days ago|at eight)$`, 'i').exec(body);
  if (time) out.push(`${time[2]} ${time[1]}`);
  const front = /^((?:if|although|when|while) [^,]+), (.+)$/i.exec(body);
  if (front) out.push(`${front[2]} ${front[1]}`);
  const back = /^(.+) ((?:when|while|because|if|as soon as|until) .+)$/i.exec(body);
  if (back && !front && !/^(if|although)\b|\b(asked|wait here)\b/i.test(body)) out.push(`${back[2]} ${back[1]}`);
  return out;
}
const isName = (w: string) => ['English', 'Anna'].includes(w);

function readTask(rng: Rng, lesson: Lesson): TextTask {
  return {
    ...base(LEVEL_NUMBER[lesson.level]),
    kind: 'text',
    prompt: 'Прочитайте текст',
    textId: lesson.id,
    english: true,
    paragraphs: lesson.read.text.split('\n'),
    questions: lesson.read.questions.map(({ question, options }) => {
      const mixed = shuffle(rng, options);
      return {
        type: 'meaning',
        question,
        options: mixed,
        correct: mixed.indexOf(options[0]),
        explanation: 'Найдите это место в тексте.',
      };
    }),
    steps: ['Перечитайте текст и найдите место, где был ответ.'],
  };
}

/** Практика урока: узнать слова, понять правило, собрать фразы, написать, послушать, прочитать. */
export function lessonTasks(rng: Rng, lesson: Lesson, audio: boolean): Task[] {
  const level = LEVEL_NUMBER[lesson.level];
  const words = shuffle(rng, lesson.words).map((w) => ({ ...w, lesson: lesson.id }));
  const phrases = shuffle(rng, lesson.say);
  return [
    ...words.slice(0, 7).map((w, i) => wordChoice(rng, w, level, i % 2 === 1, audio)),
    ...shuffle(rng, lesson.gaps).map((g) => gapTask(rng, g, level)),
    ...phrases.slice(0, 4).map((p) => orderTask(rng, p, lesson)),
    ...words.slice(7, 12).map((w) => wordWrite(w, level)),
    ...(audio && phrases[4] ? [dictation(phrases[4].answers[0], phrases[4].ru, level)] : []),
    readTask(rng, lesson),
  ];
}

/** Повторение слов: знакомые недавно — выбором, закреплённые — письменно. */
export function reviewTasks(rng: Rng, state: EnglishState, now: number, audio: boolean, limit = 20): Task[] {
  return dueWords(state, now)
    .slice(0, limit)
    .map((w) => {
      const { box, fixing } = state.words[w.en];
      const level = LEVEL_NUMBER[findLesson(w.lesson)!.level];
      return box >= 2 && fixing === 0 ? wordWrite(w, level) : wordChoice(rng, w, level, rng() < 0.5, audio);
    });
}

/** Проверка уровня: вопросы из всех уроков уровня, без подсказок. */
export function levelTest(rng: Rng, id: CourseLevel): Task[] {
  const lessons = lessonsOf(id);
  const level = LEVEL_NUMBER[id];
  const gaps = lessons.flatMap((l) => sample(rng, l.gaps, 1).map((g) => gapTask(rng, g, level)));
  const phrases = sample(rng, lessons, 5).map((l) => orderTask(rng, sample(rng, l.say, 1)[0], l));
  const words = sample(rng, COURSE_WORDS.filter((w) => findLesson(w.lesson)?.level === id), 5).map((w) => wordWrite(w, level));
  return [...shuffle(rng, gaps), ...phrases, ...words];
}

/** Неправильные глаголы: прошедшее время и третья форма. */
export function verbTasks(rng: Rng, count = 15): WriteTask[] {
  return sample(rng, IRREGULAR.slice(1), count).map(([verb, past, third, ru]) => {
    const askThird = rng() < 0.5;
    const answer = askThird ? third : past;
    return {
      ...base(2),
      kind: 'write',
      lang: 'en',
      prompt: `${verb} (${ru}): ${askThird ? 'третья форма, I have ___' : 'прошедшее время, yesterday I ___'}`,
      answer,
      ...(answer === 'got' && askThird ? { alt: ['gotten'] } : {}),
      steps: [`${verb} — ${past} — ${third}.`, 'Проговорите все три формы вслух три раза.'],
    };
  });
}
