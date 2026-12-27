import { fractionText, gcd } from '../math';
import { int, pick, type Rng } from '../rng';
import type { Exercise } from '../types';
import { numberExercise, type NumberDraft } from './helpers';

const PLACES = ['Единицы', 'Десятки', 'Сотни', 'Тысячи', 'Десятки тысяч', 'Сотни тысяч'];
const digitsOf = (n: number) => String(n).split('').reverse().map(Number);

function columnAdd(a: number, b: number): NumberDraft {
  const x = digitsOf(a);
  const y = digitsOf(b);
  const steps: string[] = [];
  let carry = 0;
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const parts = [x[i], y[i]].filter((d) => d !== undefined);
    const sum = parts.reduce((s, d) => s + d, carry);
    const text = `${PLACES[i]}: ${parts.join(' + ')}${carry ? ` + ${carry} (из памяти)` : ''} = ${sum}`;
    carry = Math.floor(sum / 10);
    steps.push(carry ? `${text}. Пишем ${sum % 10}, ${carry} запоминаем.` : `${text}.`);
  }
  if (carry) steps.push(`Записываем впереди ${carry}.`);
  steps.push(`Ответ: ${a + b}.`);
  return {
    prompt: `${a} + ${b}`,
    answer: a + b,
    column: { top: String(a), bottom: String(b), op: '+' },
    steps,
  };
}

function columnSub(a: number, b: number): NumberDraft {
  const x = digitsOf(a);
  const y = digitsOf(b);
  const steps: string[] = [];
  let borrow = 0;
  for (let i = 0; i < x.length; i++) {
    const low = y[i] ?? 0;
    const have = x[i] - borrow;
    const note = borrow ? ` (один занят, осталось ${have})` : '';
    if (have < low) {
      steps.push(
        have < 0
          ? `${PLACES[i]}: здесь 0, и один уже занят. Занимаем слева, остаётся 9: 9 − ${low} = ${9 - low}.`
          : `${PLACES[i]}: ${x[i]}${note} — меньше, чем ${low}. Занимаем слева: ${have + 10} − ${low} = ${have + 10 - low}.`,
      );
      borrow = 1;
    } else {
      steps.push(`${PLACES[i]}: ${x[i]}${note} − ${low} = ${have - low}.`);
      borrow = 0;
    }
  }
  steps.push(`Ответ: ${a - b}.`);
  return {
    prompt: `${a} − ${b}`,
    answer: a - b,
    column: { top: String(a), bottom: String(b), op: '−' },
    steps,
  };
}

function columnMul(a: number, b: number): NumberDraft {
  const parts = digitsOf(b)
    .map((d, i) => ({ d, zeros: 10 ** i }))
    .filter((p) => p.d > 0);
  const steps = parts.map(
    ({ d, zeros }) => `${a} × ${d * zeros} = ${a * d * zeros}${zeros > 1 ? ' (со сдвигом влево)' : ''}.`,
  );
  if (parts.length > 1) {
    steps.push(`Складываем: ${parts.map((p) => a * p.d * p.zeros).join(' + ')} = ${a * b}.`);
  }
  return {
    prompt: `${a} × ${b}`,
    answer: a * b,
    column: { top: String(a), bottom: String(b), op: '×' },
    steps,
  };
}

/** Деление уголком: шаги повторяют запись на бумаге. */
function longDiv(divisor: number, quotient: number): NumberDraft {
  const total = divisor * quotient;
  const steps: string[] = [];
  let rest = 0;
  let started = false;
  for (const digit of String(total)) {
    rest = rest * 10 + Number(digit);
    const q = Math.floor(rest / divisor);
    if (!started && q === 0) continue;
    started = true;
    steps.push(
      `${rest} : ${divisor} — берём по ${q}. ${divisor} × ${q} = ${divisor * q}, остаток ${rest - divisor * q}.`,
    );
    rest -= divisor * q;
  }
  steps.push(`Записанные цифры дают ответ: ${quotient}.`);
  return { prompt: `${total} : ${divisor}`, answer: quotient, steps };
}

function fractionOp(n1: number, d1: number, n2: number, d2: number, op: '+' | '−'): NumberDraft {
  const common = (d1 * d2) / gcd(d1, d2);
  const a = n1 * (common / d1);
  const b = n2 * (common / d2);
  const sum = op === '+' ? a + b : a - b;
  const answer = fractionText(sum, common);
  const steps =
    d1 === d2
      ? [`Знаменатели одинаковые (${d1}), работаем только с числителями.`]
      : [`Приводим к общему знаменателю ${common}: ${a}/${common} и ${b}/${common}.`];
  steps.push(`${a} ${op} ${b} = ${sum}, получаем ${sum}/${common}.`);
  if (answer !== `${sum}/${common}`) steps.push(`Сокращаем: ${answer}.`);
  return { prompt: `${n1}/${d1} ${op} ${n2}/${d2}`, answer, fraction: true, steps };
}

function sameDen(rng: Rng): NumberDraft {
  const d = int(rng, 4, 9);
  const a = int(rng, 1, d - 2);
  return fractionOp(a, d, int(rng, 1, d - 1 - a), d, '+');
}

function differentDen(rng: Rng, dens: readonly number[], multiple: boolean): NumberDraft {
  const d1 = pick(rng, dens);
  const d2 = multiple ? d1 * int(rng, 2, 3) : pick(rng, dens.filter((d) => d !== d1));
  const n1 = int(rng, 1, d1 - 1);
  const n2 = int(rng, 1, d2 - 1);
  if (rng() < 0.5) return fractionOp(n1, d1, n2, d2, '+');
  // Большую дробь ставим первой, чтобы ответ не был отрицательным
  const bigger = n1 * d2 >= n2 * d1;
  if (n1 * d2 === n2 * d1) return fractionOp(n1, d1, n2, d2, '+');
  return bigger ? fractionOp(n1, d1, n2, d2, '−') : fractionOp(n2, d2, n1, d1, '−');
}

function mulFractions(rng: Rng): NumberDraft {
  const [d1, d2] = [int(rng, 2, 9), int(rng, 2, 9)];
  const [n1, n2] = [int(rng, 1, d1 - 1), int(rng, 1, d2 - 1)];
  if (rng() < 0.5) {
    const answer = fractionText(n1 * n2, d1 * d2);
    return {
      prompt: `${n1}/${d1} × ${n2}/${d2}`,
      answer,
      fraction: true,
      steps: [
        `Умножаем верх на верх, низ на низ: ${n1 * n2}/${d1 * d2}.`,
        `В сокращённом виде: ${answer}.`,
      ],
    };
  }
  const answer = fractionText(n1 * d2, d1 * n2);
  return {
    prompt: `${n1}/${d1} : ${n2}/${d2}`,
    answer,
    fraction: true,
    steps: [
      `Деление — это умножение на перевёрнутую дробь: ${n1}/${d1} × ${d2}/${n2}.`,
      `Получаем ${n1 * d2}/${d1 * n2}.`,
      `В сокращённом виде: ${answer}.`,
    ],
  };
}

function percentOf(percent: number, whole: number): NumberDraft {
  return {
    prompt: `${percent}% от ${whole}`,
    answer: (percent * whole) / 100,
    steps: [
      `1% — это сотая часть: ${whole} : 100 = ${String(whole / 100).replace('.', ',')}.`,
      `Умножаем на ${percent}: получаем ${(percent * whole) / 100}.`,
    ],
  };
}

function mixed(prompt: string, answer: number, steps: string[]): NumberDraft {
  return { prompt, answer, steps };
}

const PAPER_TIP = 'Возьмите лист бумаги: решать всё в уме не нужно.';

export const writtenExercises: Exercise[] = [
  numberExercise('written', {
    id: 'w-add',
    window: 5,
    title: 'Сложение столбиком',
    description: 'Числа друг под другом, разряд под разрядом',
    howTo: [PAPER_TIP, 'Начинайте справа, с единиц. Если вышло 10 и больше — запомните единицу.'],
    example: {
      question: '47 + 38',
      solution: ['7 + 8 = 15: пишем 5, запоминаем 1.', '4 + 3 + 1 = 8.', 'Ответ: 85.'],
    },
    levels: [
      (r) => columnAdd(int(r, 1, 4) * 10 + int(r, 1, 4), int(r, 1, 4) * 10 + int(r, 1, 5)),
      (r) => columnAdd(int(r, 15, 69), int(r, 15, 69)),
      (r) => columnAdd(int(r, 120, 599), int(r, 25, 399)),
      (r) => columnAdd(int(r, 1200, 6999), int(r, 350, 2999)),
      (r) => columnAdd(int(r, 12000, 89999), int(r, 12000, 89999)),
    ],
  }),
  numberExercise('written', {
    id: 'w-sub',
    window: 5,
    title: 'Вычитание столбиком',
    description: 'С заимствованием из старшего разряда',
    howTo: [PAPER_TIP, 'Если верхняя цифра меньше нижней, занимайте десяток слева.'],
    example: {
      question: '63 − 28',
      solution: ['3 меньше 8, занимаем: 13 − 8 = 5.', '6 − 1 − 2 = 3.', 'Ответ: 35.'],
    },
    levels: [
      (r) => columnSub(int(r, 5, 9) * 10 + int(r, 5, 9), int(r, 1, 4) * 10 + int(r, 1, 5)),
      (r) => columnSub(int(r, 51, 98), int(r, 13, 49)),
      (r) => columnSub(int(r, 320, 999), int(r, 45, 319)),
      (r) => columnSub(int(r, 3000, 9999), int(r, 450, 2999)),
      (r) => columnSub(int(r, 40000, 99999), int(r, 4500, 39999)),
    ],
  }),
  numberExercise('written', {
    id: 'w-mul',
    window: 4,
    title: 'Умножение столбиком',
    description: 'От однозначного множителя до трёхзначного',
    howTo: [PAPER_TIP, 'Каждая следующая строка сдвигается на одну клетку влево.'],
    example: {
      question: '23 × 14',
      solution: ['23 × 4 = 92.', '23 × 10 = 230.', '92 + 230 = 322.'],
    },
    levels: [
      (r) => columnMul(int(r, 11, 34), int(r, 2, 3)),
      (r) => columnMul(int(r, 24, 99), int(r, 3, 9)),
      (r) => columnMul(int(r, 12, 49), int(r, 11, 29)),
      (r) => columnMul(int(r, 112, 499), int(r, 12, 59)),
      (r) => columnMul(int(r, 212, 989), int(r, 112, 499)),
    ],
  }),
  numberExercise('written', {
    id: 'w-div',
    window: 4,
    title: 'Деление уголком',
    description: 'Деление без остатка',
    howTo: [PAPER_TIP, 'Проверьте себя: умножьте ответ на делитель.'],
    example: {
      question: '96 : 4',
      solution: ['9 : 4 — берём по 2, остаток 1.', '16 : 4 = 4.', 'Ответ: 24.'],
    },
    levels: [
      (r) => longDiv(int(r, 2, 4), int(r, 11, 22)),
      (r) => longDiv(int(r, 3, 9), int(r, 21, 99)),
      (r) => longDiv(int(r, 3, 9), int(r, 104, 499)),
      (r) => longDiv(int(r, 11, 29), int(r, 12, 99)),
      (r) => longDiv(int(r, 21, 89), int(r, 102, 399)),
    ],
  }),
  numberExercise('written', {
    id: 'w-percent',
    window: 5,
    title: 'Проценты',
    description: 'Найти часть от числа, скидку, целое',
    howTo: [PAPER_TIP, 'Один процент — это сотая часть числа. 10% — десятая, 50% — половина.'],
    example: { question: '15% от 200', solution: ['1% — это 2.', '2 × 15 = 30.'] },
    levels: [
      (r) => percentOf(pick(r, [10, 50]), int(r, 1, 10) * 20),
      (r) => percentOf(pick(r, [10, 20, 25, 50]), int(r, 1, 15) * 20),
      (r) => percentOf(int(r, 1, 19) * 5, int(r, 1, 12) * 100),
      (r) => {
        const price = int(r, 5, 60) * 100;
        const percent = int(r, 1, 8) * 5;
        const off = (price * percent) / 100;
        return {
          prompt: `Куртка стоила ${price} ₽. Скидка ${percent}%. Сколько она стоит теперь?`,
          answer: price - off,
          unit: '₽',
          steps: [`Скидка: ${price} : 100 × ${percent} = ${off}.`, `${price} − ${off} = ${price - off}.`],
        };
      },
      (r) => {
        const percent = pick(r, [5, 10, 15, 20, 25, 30, 40, 60]);
        const whole = int(r, 2, 30) * 20;
        const part = (percent * whole) / 100;
        return {
          prompt: `${percent}% числа — это ${part}. Найдите само число.`,
          answer: whole,
          steps: [
            `Находим 1%: ${part} : ${percent} = ${String(whole / 100).replace('.', ',')}.`,
            `Всё число — это 100%: умножаем на 100, получаем ${whole}.`,
          ],
        };
      },
    ],
  }),
  numberExercise('written', {
    id: 'w-fraction',
    window: 5,
    title: 'Дроби',
    description: 'Сложение, вычитание, умножение и деление',
    howTo: [
      PAPER_TIP,
      'Складывать и вычитать можно только дроби с одинаковым знаменателем.',
      'Ответ вводите через косую черту: 3/4. Сокращать не обязательно.',
    ],
    example: {
      question: '1/2 + 1/4',
      solution: ['1/2 — это 2/4.', '2/4 + 1/4 = 3/4.'],
    },
    levels: [
      (r) => {
        const part = int(r, 2, 5);
        const whole = part * int(r, 2, 8);
        return {
          prompt: `1/${part} от ${whole}`,
          answer: whole / part,
          steps: [`Делим ${whole} на ${part} равных частей: ${whole / part}.`],
        };
      },
      sameDen,
      (r) => differentDen(r, [2, 3, 4, 5], true),
      (r) => differentDen(r, [2, 3, 4, 5, 6, 8], false),
      mulFractions,
    ],
  }),
  numberExercise('written', {
    id: 'w-mixed',
    window: 5,
    title: 'Смешанные примеры',
    description: 'Несколько действий с правильным порядком',
    howTo: [PAPER_TIP, 'Сначала скобки, затем умножение и деление, потом сложение и вычитание.'],
    example: { question: '4 + 3 × 5', solution: ['Сначала умножение: 3 × 5 = 15.', '4 + 15 = 19.'] },
    levels: [
      (r) => {
        const [a, b, c] = [int(r, 5, 20), int(r, 5, 20), int(r, 1, 9)];
        return mixed(`${a} + ${b} − ${c}`, a + b - c, [
          `${a} + ${b} = ${a + b}.`,
          `${a + b} − ${c} = ${a + b - c}.`,
        ]);
      },
      (r) => {
        const [a, b, c] = [int(r, 2, 30), int(r, 2, 9), int(r, 2, 9)];
        return mixed(`${a} + ${b} × ${c}`, a + b * c, [
          `Сначала умножение: ${b} × ${c} = ${b * c}.`,
          `${a} + ${b * c} = ${a + b * c}.`,
        ]);
      },
      (r) => {
        const [a, b, c, d] = [int(r, 5, 30), int(r, 5, 30), int(r, 2, 6), int(r, 2, 40)];
        return mixed(`(${a} + ${b}) × ${c} + ${d}`, (a + b) * c + d, [
          `Скобки: ${a} + ${b} = ${a + b}.`,
          `${a + b} × ${c} = ${(a + b) * c}.`,
          `${(a + b) * c} + ${d} = ${(a + b) * c + d}.`,
        ]);
      },
      (r) => {
        const [b, q, c, d] = [int(r, 3, 9), int(r, 11, 40), int(r, 12, 30), int(r, 3, 9)];
        return mixed(`${b * q} : ${b} + ${c} × ${d}`, q + c * d, [
          `Деление: ${b * q} : ${b} = ${q}.`,
          `Умножение: ${c} × ${d} = ${c * d}.`,
          `${q} + ${c * d} = ${q + c * d}.`,
        ]);
      },
      (r) => {
        const [k, q, c, d] = [int(r, 4, 12), int(r, 15, 40), int(r, 12, 35), int(r, 3, 9)];
        const x = int(r, 20, k * q - 20);
        return mixed(`(${x} + ${k * q - x}) : ${k} + ${c} × ${d} − ${q}`, c * d, [
          `Скобки: ${x} + ${k * q - x} = ${k * q}.`,
          `Деление: ${k * q} : ${k} = ${q}.`,
          `Умножение: ${c} × ${d} = ${c * d}.`,
          `${q} + ${c * d} − ${q} = ${c * d}.`,
        ]);
      },
    ],
  }),
];
