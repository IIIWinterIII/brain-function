import { pick, range, sample, shuffle, type Rng } from '../rng';
import type { Exercise, Level, TextQuestion } from '../types';
import { WORDS } from '../content/words';
import { SCENES } from '../content/scenes';
import { byLevel } from './helpers';

const DIGITS = range(0, 9).map(String);
const LETTERS = ['А', 'Б', 'В', 'Д', 'К', 'Л', 'М', 'Н', 'Р', 'Т'];
const SYMBOLS = ['●', '▲', '■', '◆', '★', '✚'];
const OBJECTS = ['●', '▲', '■', '◆', '★', '✚', '♣'];

/** Последовательность без одинаковых соседей: так честнее проверяется память, а не внимание. */
function sequence(rng: Rng, pad: readonly string[], length: number): string[] {
  const out: string[] = [];
  while (out.length < length) {
    const next = pick(rng, pad);
    if (next !== out[out.length - 1]) out.push(next);
  }
  return out;
}

const CHUNK_TIP = 'Группируйте: 4 7 1 9 легче запомнить как 47 и 19.';

function buildScene(rng: Rng, level: Level) {
  const scene = pick(rng, SCENES);
  const hero = pick(rng, scene.heroes);
  const slotCount = byLevel(level, [3, 4, 5, 6, 8]);
  const questionCount = byLevel(level, [2, 3, 3, 4, 5]);
  // Порядок предложений сохраняем, чтобы рассказ оставался связным
  const slots = sample(rng, range(0, scene.slots.length - 1), slotCount)
    .sort((a, b) => a - b)
    .map((i) => {
      const slot = scene.slots[i];
      return { slot, value: pick(rng, slot.values) };
    });
  const sentences = slots.map(({ slot, value }) => slot.text.replace('*', value));
  const questions: TextQuestion[] = shuffle(rng, slots)
    .slice(0, questionCount)
    .map(({ slot, value }) => {
      const options = shuffle(rng, [
        value,
        ...sample(rng, slot.values.filter((v) => v !== value), 3),
      ]);
      return {
        type: 'fact',
        question: slot.question,
        options,
        correct: options.indexOf(value),
        explanation: `В тексте было: «${slot.text.replace('*', value)}»`,
      };
    });
  return { scene, text: [`${hero} ${scene.opening}`, ...sentences].join(' '), questions };
}

export const memoryExercises: Exercise[] = [
  {
    id: 'mem-digits',
    category: 'memory',
    title: 'Ряд чисел',
    description: 'Кратковременная память: запомнить цифры и повторить',
    howTo: [CHUNK_TIP, 'Проговаривайте ряд про себя в ровном ритме.'],
    example: { question: '4 7 1 9', solution: ['Делим на пары: 47 и 19.', 'Повторяем: 47, 19 — вводим 4 7 1 9.'] },
    window: 5,
    repeatMistakes: false,
    generate: (rng, level) => {
      const items = sequence(rng, DIGITS, byLevel(level, [3, 4, 5, 6, 8]));
      return {
        kind: 'recall',
        exerciseId: 'mem-digits',
        level,
        prompt: 'Запомните цифры и введите их в том же порядке',
        items,
        answer: items,
        pad: DIGITS,
        mode: 'together',
        showMs: 2000 + items.length * 700,
        steps: [`Ряд был таким: ${items.join(' ')}.`, CHUNK_TIP],
      };
    },
  },
  {
    id: 'mem-visual',
    category: 'memory',
    title: 'Расположение предметов',
    description: 'Зрительная память: где что лежало',
    howTo: [
      'Представьте, что фигуры соединены линией: какой получается рисунок?',
      'Замечайте углы и середину поля — от них легче отсчитывать.',
    ],
    example: {
      question: 'На поле 3 × 3 видны ● и ▲',
      solution: ['● — левый верхний угол.', '▲ — середина нижнего ряда.', 'Нажимаем эти же клетки по очереди.'],
    },
    window: 5,
    repeatMistakes: false,
    generate: (rng, level) => {
      const cols = byLevel(level, [3, 3, 4, 4, 5]);
      const size = cols * cols;
      const count = byLevel(level, [2, 3, 4, 5, 6]);
      const cells = sample(rng, range(0, size - 1), count);
      const objects = sample(rng, OBJECTS, count).map((symbol, i) => ({ symbol, cell: cells[i] }));
      return {
        kind: 'places',
        exerciseId: 'mem-visual',
        level,
        prompt: 'Запомните, где лежит каждая фигура',
        cols,
        size,
        objects,
        showMs: 1500 + count * 1200,
        steps: objects.map(
          ({ symbol, cell }) => `${symbol} — ряд ${Math.floor(cell / cols) + 1}, место ${(cell % cols) + 1}.`,
        ),
      };
    },
  },
  {
    id: 'mem-sequence',
    category: 'memory',
    title: 'Последовательности',
    description: 'Числа, буквы и символы по одному',
    howTo: ['После каждого нового знака быстро повторите про себя весь ряд с начала.'],
    example: { question: 'К, М, А', solution: ['К', 'К, М', 'К, М, А — повторяем ряд, пока он растёт.'] },
    window: 5,
    repeatMistakes: false,
    generate: (rng, level) => {
      const pad = pick(rng, [DIGITS, LETTERS, SYMBOLS]);
      const items = sequence(rng, pad, byLevel(level, [3, 4, 5, 6, 7]));
      return {
        kind: 'recall',
        exerciseId: 'mem-sequence',
        level,
        prompt: 'Знаки появятся по одному. Повторите их в том же порядке',
        items,
        answer: items,
        pad,
        mode: 'one-by-one',
        showMs: byLevel(level, [1300, 1200, 1100, 1000, 900]),
        steps: [`Последовательность: ${items.join(' ')}.`, 'Повторяйте весь ряд с начала после каждого знака.'],
      };
    },
  },
  {
    id: 'mem-words',
    category: 'memory',
    title: 'Список слов',
    description: 'Запомнить слова и вспомнить их после паузы',
    howTo: [
      'Свяжите слова в маленькую историю или картинку — чем необычнее, тем лучше.',
      'Порядок слов не важен.',
    ],
    example: {
      question: 'лампа, река, ключ',
      solution: ['Представьте: лампа плывёт по реке, а внутри неё ключ.', 'По картинке легко вернуть все три слова.'],
    },
    window: 4,
    repeatMistakes: false,
    generate: (rng, level) => {
      const count = byLevel(level, [4, 5, 5, 7, 9]);
      const picked = sample(rng, WORDS, count * 2);
      const words = picked.slice(0, count);
      const recognise = level <= 2;
      return {
        kind: 'words',
        exerciseId: 'mem-words',
        level,
        prompt: 'Запомните слова',
        words,
        ...(recognise ? { pool: shuffle(rng, picked) } : {}),
        showMs: 3000 + count * 2000,
        delayMs: byLevel(level, [5000, 8000, 8000, 12000, 15000]),
        steps: [`В списке были: ${words.join(', ')}.`, 'Попробуйте связать их в одну короткую историю.'],
      };
    },
  },
  {
    id: 'mem-text',
    category: 'memory',
    title: 'Короткий текст',
    description: 'Запомнить подробности небольшого рассказа',
    howTo: [
      'Задавайте тексту вопросы: кто, где, когда, сколько?',
      'Представляйте происходящее как сцену из фильма.',
    ],
    example: {
      question: '«Олег поехал в Тверь. Билет стоил 640 рублей.»',
      solution: ['Кто? Олег.', 'Куда? В Тверь.', 'Сколько стоил билет? 640 рублей.'],
    },
    window: 4,
    repeatMistakes: false,
    generate: (rng, level) => {
      const { scene, text, questions } = buildScene(rng, level);
      return {
        kind: 'text',
        exerciseId: 'mem-text',
        level,
        prompt: 'Прочитайте и запомните подробности',
        textId: scene.id,
        paragraphs: [text],
        questions,
        steps: ['Перечитайте текст и найдите место, где был ответ.'],
      };
    },
  },
  {
    id: 'mem-back',
    category: 'memory',
    title: 'Обратный порядок',
    description: 'Удержать ряд цифр и ввести его с конца',
    howTo: ['Сначала уверенно повторите ряд вперёд, затем идите с последней цифры.'],
    example: { question: '3 8 5', solution: ['Вперёд: 3, 8, 5.', 'С конца: 5, 8, 3.'] },
    window: 5,
    repeatMistakes: false,
    generate: (rng, level) => {
      const items = sequence(rng, DIGITS, byLevel(level, [2, 3, 4, 5, 6]));
      const answer = [...items].reverse();
      return {
        kind: 'recall',
        exerciseId: 'mem-back',
        level,
        prompt: 'Запомните цифры и введите их в обратном порядке, с конца',
        items,
        answer,
        pad: DIGITS,
        mode: 'together',
        showMs: 2500 + items.length * 900,
        steps: [`Ряд: ${items.join(' ')}.`, `В обратном порядке: ${answer.join(' ')}.`],
      };
    },
  },
];
