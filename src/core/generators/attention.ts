import { int, pick, range, sample, shuffle, type Rng } from '../rng';
import type { CellsTask, Exercise, Level } from '../types';
import { byLevel, type Five } from './helpers';

const DIGITS = range(0, 9).map(String);

/** Сетки по уровням: [колонок, рядов]. Больше семи колонок не берём — клетки станут мелкими для пальца. */
const GRIDS: Five<readonly [number, number]> = [
  [4, 4],
  [5, 5],
  [6, 6],
  [6, 8],
  [7, 9],
] as const;

/** Клетки, где лежат нужные знаки, и заполнение остальных. */
function hideTargets(
  rng: Rng,
  size: number,
  targets: readonly string[],
  count: number,
  fillers: readonly string[],
): { cells: string[]; correct: number[] } {
  const correct = sample(rng, range(0, size - 1), count).sort((a, b) => a - b);
  const cells = Array.from({ length: size }, () => pick(rng, fillers));
  // Каждый искомый знак встречается хотя бы раз
  shuffle(rng, correct).forEach((cell, i) => {
    cells[cell] = targets[i % targets.length];
  });
  return { cells, correct };
}

const foundSteps = (task: Pick<CellsTask, 'correct' | 'cols'>): string[] => [
  `Всего нужно было отметить: ${task.correct.length}. Пропущенные клетки выделены на поле.`,
  'Ведите взгляд по строкам слева направо и не возвращайтесь: так пропусков меньше.',
];

/** Наборы похожих знаков: первый — искомый. */
const EASY_SYMBOLS = [
  ['●', '■', '▲', '◆'],
  ['▲', '■', '●', '★'],
  ['★', '✚', '●', '■'],
] as const;
const SIMILAR_LETTERS = [
  ['Ш', 'Щ', 'Ц', 'И'],
  ['Й', 'И', 'Н', 'Ц'],
  ['Ь', 'Ъ', 'Ы', 'В'],
  ['О', 'С', 'Ю', 'Ф'],
  ['З', 'Э', 'В', 'Е'],
  ['Л', 'П', 'Д', 'А'],
] as const;

interface Condition {
  text: string;
  test: (n: number) => boolean;
  why: string;
}

function makeCondition(rng: Rng, level: Level): Condition {
  if (level === 1) {
    const limit = int(rng, 8, 13);
    return pick(rng, [
      { text: `больше ${limit}`, test: (n: number) => n > limit, why: `Подходят числа от ${limit + 1} и выше.` },
      { text: `меньше ${limit}`, test: (n: number) => n < limit, why: `Подходят числа до ${limit - 1} включительно.` },
    ]);
  }
  if (level === 2) {
    const even = rng() < 0.5;
    return {
      text: even ? 'чётные' : 'нечётные',
      test: (n) => (n % 2 === 0) === even,
      why: even ? 'Чётные оканчиваются на 0, 2, 4, 6, 8.' : 'Нечётные оканчиваются на 1, 3, 5, 7, 9.',
    };
  }
  if (level === 3) {
    const even = rng() < 0.5;
    const limit = int(rng, 20, 30);
    return {
      text: `${even ? 'чётные' : 'нечётные'} и больше ${limit}`,
      test: (n) => (n % 2 === 0) === even && n > limit,
      why: `Проверяйте два условия по очереди: сначала «больше ${limit}», затем последнюю цифру.`,
    };
  }
  if (level === 4) {
    const d = pick(rng, [3, 4, 5]);
    return {
      text: `которые делятся на ${d}`,
      test: (n) => n % d === 0,
      why: `Подходят числа из таблицы на ${d}: ${d}, ${d * 2}, ${d * 3}, ${d * 4} и так далее.`,
    };
  }
  const sum = int(rng, 7, 10);
  const from = int(rng, 20, 30);
  return pick(rng, [
    {
      text: `у которых сумма цифр равна ${sum}`,
      test: (n: number) => Math.floor(n / 10) + (n % 10) === sum,
      why: `Складывайте две цифры числа и сравнивайте с ${sum}.`,
    },
    {
      text: `которые делятся на 3 и больше ${from}`,
      test: (n: number) => n % 3 === 0 && n > from,
      why: `Сначала отбросьте всё, что не больше ${from}, затем проверьте деление на 3.`,
    },
  ]);
}

interface Rule {
  rule: string;
  test: (n: number) => boolean;
}
const RULES: readonly Rule[] = [
  { rule: 'Чётное?', test: (n) => n % 2 === 0 },
  { rule: 'Больше 50?', test: (n) => n > 50 },
  { rule: 'Есть цифра 3?', test: (n) => String(n).includes('3') },
];

export const attentionExercises: Exercise[] = [
  {
    id: 'att-digits',
    category: 'attention',
    title: 'Поиск цифр',
    description: 'Найти все заданные цифры среди других',
    howTo: ['Двигайтесь по строкам в одном направлении, не перескакивая.'],
    example: { question: 'Найдите все 7: 3 7 1 7 9', solution: ['Идём слева направо.', 'Семёрки стоят на втором и четвёртом местах.'] },
    window: 5,
    repeatMistakes: false,
    generate: (rng, level) => {
      const [cols, rows] = byLevel(level, GRIDS);
      const targets = sample(rng, DIGITS, level === 5 ? 2 : 1);
      const count = byLevel(level, [4, 5, 7, 9, 12]);
      const { cells, correct } = hideTargets(rng, cols * rows, targets, count, DIGITS.filter((d) => !targets.includes(d)));
      return {
        kind: 'cells',
        exerciseId: 'att-digits',
        level,
        prompt: `Отметьте все цифры ${targets.join(' и ')}`,
        cols,
        cells,
        correct,
        steps: foundSteps({ correct, cols }),
      };
    },
  },
  {
    id: 'att-symbols',
    category: 'attention',
    title: 'Поиск символов',
    description: 'Найти нужный знак среди похожих',
    howTo: ['Назовите про себя отличие искомого знака от похожих: например, «хвостик справа».'],
    example: { question: 'Найдите Щ: Ш Щ Ц Ш', solution: ['У Щ три палочки и хвостик.', 'Подходит только второй знак.'] },
    window: 5,
    repeatMistakes: false,
    generate: (rng, level) => {
      const [cols, rows] = byLevel(level, GRIDS);
      const set = shuffle(rng, pick<readonly string[]>(rng, level <= 2 ? EASY_SYMBOLS : SIMILAR_LETTERS));
      const targets = set.slice(0, level === 5 ? 2 : 1);
      const { cells, correct } = hideTargets(rng, cols * rows, targets, byLevel(level, [4, 6, 7, 9, 12]), set.slice(targets.length));
      return {
        kind: 'cells',
        exerciseId: 'att-symbols',
        level,
        prompt: `Отметьте все знаки ${targets.join(' и ')}`,
        cols,
        cells,
        correct,
        steps: foundSteps({ correct, cols }),
      };
    },
  },
  {
    id: 'att-diff',
    category: 'attention',
    title: 'Поиск отличий',
    description: 'Сравнить два поля и найти изменённые клетки',
    howTo: ['Сравнивайте построчно: прочитайте строку образца, затем ту же строку ниже.'],
    example: { question: 'Образец: А К М. Ниже: А Н М', solution: ['А и А совпадают.', 'К и Н — отличие.', 'М и М совпадают.'] },
    window: 5,
    repeatMistakes: false,
    generate: (rng, level) => {
      const [cols, rows] = byLevel(level, [[3, 3], [4, 3], [5, 4], [6, 5], [7, 6]] as const);
      const count = byLevel(level, [1, 2, 3, 4, 5]);
      const pool = level <= 2 ? DIGITS : pick(rng, SIMILAR_LETTERS);
      const reference = Array.from({ length: cols * rows }, () => pick(rng, pool));
      const correct = sample(rng, range(0, reference.length - 1), count).sort((a, b) => a - b);
      const cells = reference.map((c, i) =>
        correct.includes(i) ? pick(rng, pool.filter((p) => p !== c)) : c,
      );
      return {
        kind: 'cells',
        exerciseId: 'att-diff',
        level,
        prompt: `Найдите отличия от образца: ${count}`,
        cols,
        cells,
        correct,
        reference,
        steps: correct.map(
          (i) => `Ряд ${Math.floor(i / cols) + 1}, место ${(i % cols) + 1}: было ${reference[i]}, стало ${cells[i]}.`,
        ),
      };
    },
  },
  {
    id: 'att-condition',
    category: 'attention',
    title: 'Выбор по условию',
    description: 'Отметить только подходящие числа',
    howTo: ['Повторяйте условие про себя перед каждой новой строкой.'],
    example: { question: 'Чётные и больше 10: 8, 12, 15, 20', solution: ['8 — не больше 10.', '12 подходит.', '15 — нечётное.', '20 подходит.'] },
    window: 5,
    repeatMistakes: false,
    generate: (rng, level) => {
      const [cols, rows] = byLevel(level, [[4, 3], [4, 4], [5, 4], [5, 5], [6, 6]] as const);
      const condition = makeCondition(rng, level);
      const all = level === 1 ? range(1, 20) : level === 2 ? range(1, 30) : range(10, 60);
      const good = all.filter(condition.test);
      const bad = all.filter((n) => !condition.test(n));
      const size = cols * rows;
      const count = Math.min(int(rng, Math.floor(size / 4), Math.floor(size / 2.5)), good.length);
      const chosen = sample(rng, good, count);
      const rest = Array.from({ length: size - count }, () => pick(rng, bad));
      const numbers = shuffle(rng, [...chosen, ...rest]);
      const correct = numbers.flatMap((n, i) => (condition.test(n) ? [i] : []));
      return {
        kind: 'cells',
        exerciseId: 'att-condition',
        level,
        prompt: `Отметьте числа ${condition.text}`,
        cols,
        cells: numbers.map(String),
        correct,
        steps: [condition.why, `Подходят: ${[...chosen].sort((a, b) => a - b).join(', ')}.`],
      };
    },
  },
  {
    id: 'att-sustain',
    category: 'attention',
    title: 'Удержание внимания',
    description: 'Следить за потоком цифр и реагировать на нужную',
    howTo: [
      'Смотрите в центр экрана и дышите ровно.',
      'Если отвлеклись — просто вернитесь к следующей цифре.',
    ],
    example: { question: 'Нажимать на 4: 2, 9, 4, 1, 4', solution: ['2 и 9 пропускаем.', 'На 4 нажимаем.', '1 пропускаем, на 4 снова нажимаем.'] },
    window: 4,
    repeatMistakes: false,
    generate: (rng, level) => {
      const length = byLevel(level, [18, 24, 28, 32, 40]);
      const paired = level >= 4;
      const [target, before] = sample(rng, DIGITS.slice(1), 2);
      const count = Math.round(length * (paired ? 0.18 : 0.25));
      const items = Array.from({ length }, () => pick(rng, DIGITS.slice(1).filter((d) => d !== target)));
      // Места для целей с промежутками, чтобы на каждую хватало времени
      const free = shuffle(rng, range(1, length - 1));
      const places: number[] = [];
      for (const place of free) {
        if (places.length === count) break;
        if (places.every((p) => Math.abs(p - place) > 1)) places.push(place);
      }
      for (const place of places) {
        items[place] = target;
        if (paired) items[place - 1] = before;
      }
      if (paired) {
        // Ложные цели: та же цифра, но без нужной предыдущей
        for (const place of free) {
          const near = places.some((p) => Math.abs(p - place) <= 1);
          if (!near && items[place - 1] !== before && rng() < 0.2) items[place] = target;
        }
      }
      const targets = items.flatMap((d, i) =>
        d === target && (!paired || items[i - 1] === before) ? [i] : [],
      );
      return {
        kind: 'stream',
        exerciseId: 'att-sustain',
        level,
        prompt: paired
          ? `Нажимайте на ${target}, только если перед ней была ${before}`
          : `Нажимайте каждый раз, когда видите ${target}`,
        items,
        targets,
        stepMs: byLevel(level, [1500, 1350, 1200, 1200, 1050]),
        steps: [
          `Нужных моментов было: ${targets.length}.`,
          'Отвлекаться нормально. Навык в том, чтобы заметить это и вернуться.',
        ],
      };
    },
  },
  {
    id: 'att-switch',
    category: 'attention',
    title: 'Переключение внимания',
    description: 'Отвечать на вопросы, когда правило меняется',
    howTo: ['Сначала прочитайте вопрос и только потом смотрите на число.'],
    example: { question: 'Чётное? 47. Больше 50? 47', solution: ['47 — нечётное, ответ «Нет».', '47 меньше 50, ответ «Нет».'] },
    window: 4,
    repeatMistakes: false,
    generate: (rng, level) => {
      const length = byLevel(level, [6, 8, 10, 12, 16]);
      const rules = sample(rng, RULES, level >= 4 ? 3 : 2);
      const block = byLevel(level, [3, 2, 1, 1, 1]);
      let current = 0;
      const items = Array.from({ length }, (_, i) => {
        if (i > 0 && i % block === 0) {
          // На первых уровнях правило меняется по расписанию, дальше — непредсказуемо
          current = level <= 2 ? (current + 1) % rules.length : int(rng, 0, rules.length - 1);
        }
        const { rule, test } = rules[current];
        const yes = rng() < 0.5;
        const value = pick(rng, range(10, 99).filter((n) => n !== 50 && test(n) === yes));
        return { rule, value: String(value), yes };
      });
      return {
        kind: 'switch',
        exerciseId: 'att-switch',
        level,
        prompt: 'Следите за вопросом: он меняется',
        items,
        steps: ['Читайте вопрос перед каждым числом, даже если кажется, что он прежний.'],
      };
    },
  },
];
