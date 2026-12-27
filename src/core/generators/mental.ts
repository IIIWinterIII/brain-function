import { int, pick, range, type Rng } from '../rng';
import type { Exercise } from '../types';
import { numberExercise, type NumberDraft } from './helpers';

const tens = (n: number) => Math.floor(n / 10) * 10;
const ones = (n: number) => n % 10;

function addSteps(a: number, b: number): string[] {
  if (a < 10 && b < 10) {
    if (a + b <= 10) return [`К ${a} прибавляем ${b} — получаем ${a + b}.`];
    const big = Math.max(a, b);
    const small = Math.min(a, b);
    const need = 10 - big;
    return [
      `Дополним ${big} до десяти: не хватает ${need}.`,
      `${small} — это ${need} и ${small - need}.`,
      `10 + ${small - need} = ${a + b}.`,
    ];
  }
  if (a < 10 || b < 10) {
    const big = Math.max(a, b);
    const small = Math.min(a, b);
    const sum = ones(big) + small;
    return [
      `Десятки пока не трогаем: ${tens(big)}.`,
      `Складываем единицы: ${ones(big)} + ${small} = ${sum}.`,
      `Соединяем: ${tens(big)} + ${sum} = ${a + b}.`,
    ];
  }
  if (ones(a) === 0 && ones(b) === 0) {
    return [
      `Считаем десятками: ${a / 10} + ${b / 10} = ${(a + b) / 10}.`,
      `Возвращаем ноль: ${a + b}.`,
    ];
  }
  return [
    `Складываем десятки: ${tens(a)} + ${tens(b)} = ${tens(a) + tens(b)}.`,
    `Складываем единицы: ${ones(a)} + ${ones(b)} = ${ones(a) + ones(b)}.`,
    `Соединяем: ${tens(a) + tens(b)} + ${ones(a) + ones(b)} = ${a + b}.`,
  ];
}

function subSteps(a: number, b: number): string[] {
  const steps: string[] = [];
  let left = a;
  if (b >= 10) {
    steps.push(`Сначала вычитаем десятки: ${left} − ${tens(b)} = ${left - tens(b)}.`);
    left -= tens(b);
  }
  const rest = ones(b);
  if (rest === 0) return steps;
  if (rest > ones(left) && left > 10 && ones(left) > 0) {
    const first = ones(left);
    steps.push(
      `Осталось вычесть ${rest}. Сначала дойдём до круглого числа: ${left} − ${first} = ${left - first}.`,
      `Вычитаем остаток: ${left - first} − ${rest - first} = ${a - b}.`,
    );
  } else {
    steps.push(`Вычитаем единицы: ${left} − ${rest} = ${left - rest}.`);
  }
  return steps;
}

const add = (a: number, b: number): NumberDraft => ({
  prompt: `${a} + ${b}`,
  answer: a + b,
  steps: addSteps(a, b),
});
const sub = (a: number, b: number): NumberDraft => ({
  prompt: `${a} − ${b}`,
  answer: a - b,
  steps: subSteps(a, b),
});

/** Несколько действий подряд с промежуточными итогами. */
function chain(first: number, rest: readonly number[]): NumberDraft {
  let total = first;
  const steps: string[] = [];
  for (const n of rest) {
    const sign = n < 0 ? '−' : '+';
    steps.push(`${total} ${sign} ${Math.abs(n)} = ${total + n}`);
    total += n;
  }
  return {
    prompt: [first, ...rest.map((n) => `${n < 0 ? '−' : '+'} ${Math.abs(n)}`)].join(' '),
    answer: total,
    steps: ['Идём по порядку, удерживая промежуточный результат:', ...steps],
  };
}

export function mulSteps(a: number, b: number): string[] {
  if (a > 10 || b > 10) {
    const [big, small] = a > b ? [a, b] : [b, a];
    if (ones(big) === 0) {
      return [
        `Умножаем без нуля: ${big / 10} × ${small} = ${(big / 10) * small}.`,
        `Возвращаем ноль: ${big * small}.`,
      ];
    }
    return [
      `Разбиваем ${big} на ${tens(big)} и ${ones(big)}.`,
      `${tens(big)} × ${small} = ${tens(big) * small}.`,
      `${ones(big)} × ${small} = ${ones(big) * small}.`,
      `Складываем: ${tens(big) * small} + ${ones(big) * small} = ${a * b}.`,
    ];
  }
  const other = (n: number) => (a === n ? b : a);
  if (a === 1 || b === 1) return [`При умножении на 1 число не меняется: ${a * b}.`];
  if (a === 10 || b === 10) return [`Чтобы умножить на 10, допишите ноль: ${a * b}.`];
  if (a === 2 || b === 2) return [`Умножить на 2 — сложить число с собой: ${other(2)} + ${other(2)} = ${a * b}.`];
  if (a === 5 || b === 5)
    return [
      `Умножаем ${other(5)} на 10: ${other(5) * 10}.`,
      `5 — половина от 10, берём половину: ${a * b}.`,
    ];
  if (a === 9 || b === 9)
    return [
      `Умножаем ${other(9)} на 10: ${other(9) * 10}.`,
      `Одно ${other(9)} лишнее: ${other(9) * 10} − ${other(9)} = ${a * b}.`,
    ];
  if (a === 4 || b === 4)
    return [
      `Удваиваем: ${other(4)} × 2 = ${other(4) * 2}.`,
      `Ещё раз удваиваем: ${other(4) * 2} × 2 = ${a * b}.`,
    ];
  if (a === 3 || b === 3)
    return [
      `Удваиваем: ${other(3)} × 2 = ${other(3) * 2}.`,
      `Прибавляем ещё одно ${other(3)}: ${other(3) * 2} + ${other(3)} = ${a * b}.`,
    ];
  // Остались 6, 7, 8 — через пятёрку
  return [
    `Разбиваем ${b} на 5 и ${b - 5}.`,
    `${a} × 5 = ${a * 5}, ${a} × ${b - 5} = ${a * (b - 5)}.`,
    `Складываем: ${a * 5} + ${a * (b - 5)} = ${a * b}.`,
  ];
}

const mul = (a: number, b: number): NumberDraft => ({
  prompt: `${a} × ${b}`,
  answer: a * b,
  steps: mulSteps(a, b),
});

function div(divisor: number, quotient: number): NumberDraft {
  const total = divisor * quotient;
  const steps = [`Ищем число, которое при умножении на ${divisor} даёт ${total}.`];
  if (quotient > 10) {
    const easy = tens(quotient);
    steps.push(
      `${divisor} × ${easy} = ${divisor * easy}. Осталось ${total - divisor * easy}.`,
      ...(ones(quotient)
        ? [
            `${total - divisor * easy} : ${divisor} = ${ones(quotient)}.`,
            `${easy} + ${ones(quotient)} = ${quotient}.`,
          ]
        : []),
    );
  } else {
    steps.push(`${divisor} × ${quotient} = ${total}, значит ответ ${quotient}.`);
  }
  return { prompt: `${total} : ${divisor}`, answer: quotient, steps };
}

/** Пара цифр, сумма которых больше девяти (переход через десяток). */
function carryOnes(rng: Rng): [number, number] {
  const a = int(rng, 2, 9);
  return [a, int(rng, 10 - a, 9)];
}
/** Пара цифр без перехода через десяток. */
function plainOnes(rng: Rng): [number, number] {
  const a = int(rng, 1, 8);
  return [a, int(rng, 1, 9 - a)];
}

function addTwo(rng: Rng, carry: boolean, maxTens: number): NumberDraft {
  const [x, y] = carry ? carryOnes(rng) : plainOnes(rng);
  const t1 = int(rng, 1, maxTens - 1);
  const t2 = int(rng, 1, maxTens - t1);
  return add(t1 * 10 + x, t2 * 10 + y);
}

/** Вычитание двузначных; borrow — нужно ли занимать десяток. */
function subTwo(rng: Rng, borrow: boolean, minTens: number, maxTens: number): NumberDraft {
  const t1 = int(rng, minTens, maxTens);
  if (borrow) {
    const x = int(rng, 1, 8);
    return sub(t1 * 10 + x, int(rng, 1, t1 - 1) * 10 + int(rng, x + 1, 9));
  }
  const x = int(rng, 1, 9);
  return sub(t1 * 10 + x, int(rng, 1, t1 - 1) * 10 + int(rng, 1, x));
}

const missingAdd = (a: number, b: number): NumberDraft => ({
  prompt: `${a} + ☐ = ${a + b}`,
  answer: b,
  steps: [`Чтобы найти неизвестное, вычитаем: ${a + b} − ${a} = ${b}.`],
});
const missingSub = (a: number, b: number): NumberDraft => ({
  prompt: `${a} − ☐ = ${a - b}`,
  answer: b,
  steps: [`Находим разницу: ${a} − ${a - b} = ${b}.`],
});

/** Порядок важен: от простого к сложному, в этом порядке упражнения входят в общую тренировку. */
export const mentalExercises: Exercise[] = [
  numberExercise('mental', {
    id: 'add-single',
    title: 'Однозначные числа',
    description: 'Сложение чисел от 1 до 9',
    howTo: [
      'Если сумма больше десяти, сначала дополните большее число до 10.',
      'Не торопитесь: сначала важна точность, скорость придёт сама.',
    ],
    example: {
      question: '8 + 5',
      solution: ['До десяти восьмёрке не хватает 2.', '5 — это 2 и 3.', '10 + 3 = 13.'],
    },
    levels: [
      (r) => add(int(r, 1, 4), int(r, 1, 4)),
      (r) => add(...plainOnes(r)),
      (r) => add(int(r, 2, 9), int(r, 2, 9)),
      (r) => add(...carryOnes(r)),
      (r) => missingAdd(int(r, 2, 9), int(r, 3, 9)),
    ],
  }),
  numberExercise('mental', {
    id: 'sub-simple',
    title: 'Простое вычитание',
    description: 'Вычитание в пределах 20',
    howTo: [
      'Проверяйте себя сложением: ответ плюс вычтенное должно дать исходное число.',
      'Если вычитаете через десяток, сначала дойдите до 10.',
    ],
    example: { question: '13 − 5', solution: ['13 − 3 = 10.', 'Осталось вычесть 2: 10 − 2 = 8.'] },
    levels: [
      (r) => {
        const a = int(r, 3, 6);
        return sub(a, int(r, 1, a - 1));
      },
      (r) => {
        const a = int(r, 5, 10);
        return sub(a, int(r, 2, a - 1));
      },
      (r) => {
        const x = int(r, 1, 9);
        return sub(10 + x, int(r, 1, x));
      },
      (r) => {
        const x = int(r, 1, 8);
        return sub(10 + x, int(r, x + 1, 9));
      },
      (r) => missingSub(int(r, 11, 18), int(r, 3, 9)),
    ],
  }),
  numberExercise('mental', {
    id: 'add-two-one',
    title: 'Двузначное и однозначное',
    description: 'Например, 34 + 5',
    howTo: ['Десятки держите в уме, работайте только с единицами.'],
    example: { question: '34 + 5', solution: ['Единицы: 4 + 5 = 9.', '30 + 9 = 39.'] },
    levels: [
      (r) => add(10, int(r, 1, 9)),
      (r) => {
        const [x, y] = plainOnes(r);
        return add(int(r, 1, 3) * 10 + x, y);
      },
      (r) => {
        const [x, y] = plainOnes(r);
        return add(int(r, 2, 9) * 10 + x, y);
      },
      (r) => {
        const [x, y] = carryOnes(r);
        return add(int(r, 1, 8) * 10 + x, y);
      },
      (r) => missingAdd(int(r, 2, 8) * 10 + int(r, 3, 9), int(r, 4, 9)),
    ],
  }),
  numberExercise('mental', {
    id: 'mul-ten',
    title: 'Умножение на 1–10',
    description: 'Знакомство с умножением на простые числа',
    howTo: ['Умножение — это сложение одинаковых чисел: 4 × 3 — это 4 + 4 + 4.'],
    example: { question: '7 × 5', solution: ['7 × 10 = 70.', 'Половина от 70 — это 35.'] },
    levels: [
      (r) => mul(int(r, 1, 5), pick(r, [1, 2])),
      (r) => mul(int(r, 2, 10), pick(r, [2, 10])),
      (r) => mul(int(r, 2, 10), pick(r, [2, 5, 10])),
      (r) => mul(int(r, 2, 10), pick(r, [3, 4, 5])),
      (r) => mul(int(r, 3, 10), int(r, 3, 10)),
    ],
  }),
  numberExercise('mental', {
    id: 'add-two',
    title: 'Двузначные числа',
    description: 'Например, 15 + 21',
    howTo: ['Складывайте десятки с десятками, единицы с единицами, потом соединяйте.'],
    example: {
      question: '15 + 21',
      solution: ['Десятки: 10 + 20 = 30.', 'Единицы: 5 + 1 = 6.', '30 + 6 = 36.'],
    },
    levels: [
      (r) => {
        const a = int(r, 1, 5);
        return add(a * 10, int(r, 1, 9 - a) * 10);
      },
      (r) => addTwo(r, false, 5),
      (r) => addTwo(r, false, 9),
      (r) => addTwo(r, pick(r, [true, false]), 8),
      (r) => add(int(r, 45, 98), int(r, 45, 98)),
    ],
  }),
  numberExercise('mental', {
    id: 'sub-two',
    title: 'Вычитание двузначных',
    description: 'Например, 48 − 25',
    howTo: ['Вычитайте по частям: сначала десятки, затем единицы.'],
    example: { question: '48 − 25', solution: ['48 − 20 = 28.', '28 − 5 = 23.'] },
    levels: [
      (r) => {
        const a = int(r, 3, 9);
        return sub(a * 10, int(r, 1, a - 1) * 10);
      },
      (r) => {
        const x = int(r, 2, 9);
        return sub(int(r, 2, 5) * 10 + x, int(r, 1, x));
      },
      (r) => subTwo(r, false, 2, 5),
      (r) => subTwo(r, false, 5, 9),
      (r) => missingSub(int(r, 50, 99), int(r, 11, 40)),
    ],
  }),
  numberExercise('mental', {
    id: 'div-simple',
    title: 'Простое деление',
    description: 'Деление на небольшие числа',
    howTo: ['Деление проверяется умножением: ищите число, которое нужно умножить.'],
    example: { question: '18 : 3', solution: ['3 × 6 = 18.', 'Значит, 18 : 3 = 6.'] },
    levels: [
      (r) => div(2, int(r, 1, 5)),
      (r) => div(pick(r, [2, 10]), int(r, 2, 10)),
      (r) => div(pick(r, [2, 5, 10]), int(r, 2, 10)),
      (r) => div(pick(r, [3, 4, 5]), int(r, 2, 10)),
      (r) => div(int(r, 3, 6), int(r, 3, 10)),
    ],
  }),
  numberExercise('mental', {
    id: 'add-carry',
    title: 'Сложение через десяток',
    description: 'Единицы в сумме дают больше десяти',
    howTo: ['Можно округлить: 28 + 15 — это 30 + 15 минус 2.'],
    example: {
      question: '28 + 15',
      solution: ['Десятки: 20 + 10 = 30.', 'Единицы: 8 + 5 = 13.', '30 + 13 = 43.'],
    },
    levels: [
      (r) => add(...carryOnes(r)),
      (r) => {
        const [x, y] = carryOnes(r);
        return add(int(r, 1, 4) * 10 + x, y);
      },
      (r) => addTwo(r, true, 4),
      (r) => addTwo(r, true, 8),
      (r) => {
        const [x, y] = carryOnes(r);
        return add(int(r, 5, 9) * 10 + x, int(r, 5, 9) * 10 + y);
      },
    ],
  }),
  numberExercise('mental', {
    id: 'sub-borrow',
    title: 'Вычитание через десяток',
    description: 'Например, 52 − 17',
    howTo: ['Дойдите до круглого числа, потом вычтите остаток.'],
    example: { question: '52 − 17', solution: ['52 − 10 = 42.', '42 − 2 = 40.', '40 − 5 = 35.'] },
    levels: [
      (r) => {
        const x = int(r, 1, 8);
        return sub(10 + x, int(r, x + 1, 9));
      },
      (r) => {
        const x = int(r, 1, 8);
        return sub(int(r, 2, 5) * 10 + x, int(r, x + 1, 9));
      },
      (r) => subTwo(r, true, 2, 5),
      (r) => subTwo(r, true, 5, 9),
      (r) => {
        const x = int(r, 1, 8);
        return sub(100 + int(r, 1, 4) * 10 + x, int(r, 5, 9) * 10 + int(r, x + 1, 9));
      },
    ],
  }),
  numberExercise('mental', {
    id: 'add-many',
    title: 'Несколько слагаемых',
    description: 'Сложение трёх и более чисел',
    howTo: ['Ищите пары, которые дают круглое число: 7 + 5 + 3 удобнее считать как 10 + 5.'],
    example: { question: '7 + 5 + 3', solution: ['7 + 3 = 10.', '10 + 5 = 15.'] },
    levels: [
      (r) => chain(int(r, 1, 3), [int(r, 1, 3), int(r, 1, 3)]),
      (r) => chain(int(r, 2, 9), [int(r, 1, 9), int(r, 1, 9)]),
      (r) => chain(int(r, 11, 30), [int(r, 2, 9), int(r, 2, 9)]),
      (r) => chain(int(r, 11, 30), [int(r, 11, 30), int(r, 11, 30)]),
      (r) => chain(int(r, 15, 49), [int(r, 15, 49), int(r, 15, 49), int(r, 15, 49)]),
    ],
  }),
  numberExercise('mental', {
    id: 'sub-chain',
    title: 'Вычитание по цепочке',
    description: 'Несколько вычитаний подряд',
    howTo: ['Удерживайте в уме только последний результат, прошлые числа можно отпустить.'],
    example: { question: '20 − 4 − 6', solution: ['20 − 4 = 16.', '16 − 6 = 10.'] },
    levels: [
      (r) => chain(int(r, 7, 10), [-int(r, 1, 3), -int(r, 1, 3)]),
      (r) => chain(int(r, 15, 20), [-int(r, 1, 6), -int(r, 1, 6)]),
      (r) => chain(int(r, 30, 50), [-int(r, 3, 9), -int(r, 3, 9)]),
      (r) => chain(int(r, 60, 90), [-int(r, 11, 20), -int(r, 11, 20)]),
      (r) => chain(100, [-int(r, 6, 29), -int(r, 6, 29), -int(r, 6, 29)]),
    ],
  }),
  numberExercise('mental', {
    id: 'mul-table-mix',
    title: 'Таблица вперемешку',
    description: 'Примеры из таблицы умножения и пропущенные множители',
    howTo: ['Опирайтесь на лёгкие примеры: 6 × 7 — это 6 × 5 и ещё 6 × 2.'],
    example: { question: '6 × 7', solution: ['6 × 5 = 30.', '6 × 2 = 12.', '30 + 12 = 42.'] },
    levels: [
      (r) => mul(int(r, 2, 5), int(r, 2, 5)),
      (r) => mul(int(r, 2, 5), int(r, 2, 10)),
      (r) => mul(int(r, 3, 9), int(r, 3, 9)),
      (r) => mul(int(r, 6, 9), int(r, 6, 9)),
      (r) => {
        const a = int(r, 3, 9);
        const b = int(r, 4, 9);
        return {
          prompt: `${a} × ☐ = ${a * b}`,
          answer: b,
          steps: [`Делим: ${a * b} : ${a} = ${b}.`, `Проверяем: ${a} × ${b} = ${a * b}.`],
        };
      },
    ],
  }),
  numberExercise('mental', {
    id: 'div-exact',
    title: 'Деление по таблице',
    description: 'Деление без остатка, обратное таблице умножения',
    howTo: ['Вспоминайте строку таблицы для делителя.'],
    example: { question: '56 : 7', solution: ['7 × 8 = 56.', 'Значит, 56 : 7 = 8.'] },
    levels: [
      (r) => div(int(r, 2, 3), int(r, 2, 5)),
      (r) => div(int(r, 2, 5), int(r, 2, 9)),
      (r) => div(int(r, 3, 9), int(r, 2, 9)),
      (r) => div(int(r, 6, 9), int(r, 4, 9)),
      (r) => div(pick(r, range(4, 9)), int(r, 5, 9) * pick(r, [1, 10])),
    ],
  }),
  numberExercise('mental', {
    id: 'mul-two-one',
    title: 'Двузначное на однозначное',
    description: 'Например, 14 × 6',
    howTo: ['Разбейте двузначное число на десятки и единицы и умножьте по отдельности.'],
    example: { question: '14 × 6', solution: ['10 × 6 = 60.', '4 × 6 = 24.', '60 + 24 = 84.'] },
    levels: [
      (r) => mul(int(r, 1, 5) * 10, int(r, 2, 3)),
      (r) => mul(int(r, 11, 14), int(r, 2, 3)),
      (r) => mul(int(r, 12, 25), int(r, 2, 4)),
      (r) => mul(int(r, 12, 49), int(r, 3, 6)),
      (r) => mul(int(r, 23, 99), int(r, 4, 9)),
    ],
  }),
  numberExercise('mental', {
    id: 'div-hard',
    title: 'Деление двузначных и больше',
    description: 'Например, 84 : 6',
    howTo: ['Отделите удобную часть: 84 — это 60 и 24, обе делятся на 6.'],
    example: { question: '84 : 6', solution: ['60 : 6 = 10.', '24 : 6 = 4.', '10 + 4 = 14.'] },
    levels: [
      (r) => div(2, int(r, 6, 15)),
      (r) => div(int(r, 2, 3), int(r, 11, 20)),
      (r) => div(int(r, 3, 6), int(r, 11, 16)),
      (r) => div(int(r, 4, 9), int(r, 12, 30)),
      (r) => div(int(r, 11, 25), int(r, 3, 9)),
    ],
  }),
];
