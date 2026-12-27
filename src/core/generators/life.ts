import { plural } from '../math';
import { int, pick, sample, shuffle, type Rng } from '../rng';
import type { ChoiceTask, Exercise, Level } from '../types';
import { byLevel, numberExercise, shuffleOptions } from './helpers';

export const timeText = (minutes: number): string => {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
};
const minutesText = (n: number): string => {
  const h = Math.floor(n / 60);
  const m = n % 60;
  return [h && `${h} ч`, m && `${m} мин`].filter(Boolean).join(' ');
};

const GOODS = ['хлеб', 'молоко', 'сыр', 'яблоки', 'чай', 'крупа', 'масло', 'печенье', 'сок', 'овощи'];
const THINGS = ['Рюкзак', 'Свитер', 'Чайник', 'Лампа', 'Наушники', 'Кроссовки'];
const FOODS = ['Рис', 'Гречка', 'Кофе', 'Сыр', 'Орехи', 'Макароны'];

type ChoiceDraft = Pick<ChoiceTask, 'prompt' | 'options' | 'correct' | 'steps'>;
const choiceExercise = (
  info: Pick<Exercise, 'id' | 'title' | 'description' | 'howTo' | 'example'>,
  make: (rng: Rng, level: Level) => ChoiceDraft,
): Exercise => ({
  ...info,
  category: 'life',
  window: 5,
  repeatMistakes: true,
  generate: (rng, level) => ({ ...make(rng, level), kind: 'choice', exerciseId: info.id, level }),
});

/** Варианты времени вокруг верного. */
const timeOptions = (rng: Rng, answer: number, offsets: number[]) =>
  shuffleOptions(rng, [0, ...sample(rng, offsets, 3)].map((d) => ({ label: timeText(answer + d) })));

function shopping(rng: Rng, count: number, step: number, max: number) {
  const names = sample(rng, GOODS, count);
  const prices = names.map(() => int(rng, 2, max / step) * step);
  return { names, prices, total: prices.reduce((a, b) => a + b, 0) };
}
const listText = (names: string[], prices: number[]) => names.map((n, i) => `${n} — ${prices[i]} ₽`).join(', ');

export const lifeExercises: Exercise[] = [
  numberExercise('life', {
    id: 'life-change',
    window: 6,
    title: 'Касса и сдача',
    description: 'Сложить покупки, посчитать сдачу',
    howTo: ['Считайте сдачу вверх: от суммы до круглого числа, потом до купюры.'],
    example: { question: 'Покупка 370 ₽, дали 500 ₽', solution: ['От 370 до 400 — это 30.', 'От 400 до 500 — это 100.', 'Сдача 130 ₽.'] },
    levels: [
      (r) => {
        const cost = int(r, 2, 9) * 10;
        return { prompt: `Покупка стоит ${cost} ₽. Вы дали 100 ₽. Сколько сдачи?`, answer: 100 - cost, unit: '₽', steps: [`100 − ${cost} = ${100 - cost}.`] };
      },
      (r) => {
        const { names, prices, total } = shopping(r, 2, 10, 120);
        return { prompt: `В корзине: ${listText(names, prices)}. Сколько заплатить?`, answer: total, unit: '₽', steps: [`${prices.join(' + ')} = ${total}.`] };
      },
      (r) => {
        const cost = int(r, 21, 98) * 5;
        return {
          prompt: `Покупка стоит ${cost} ₽. Вы дали 500 ₽. Сколько сдачи?`,
          answer: 500 - cost,
          unit: '₽',
          steps: [`Дойдём до сотни: от ${cost} до ${Math.ceil(cost / 100) * 100} — ${Math.ceil(cost / 100) * 100 - cost}.`, `Дальше до 500. Всего ${500 - cost}.`],
        };
      },
      (r) => {
        const { names, prices, total } = shopping(r, 3, 5, 280);
        return {
          prompt: `В корзине: ${listText(names, prices)}. Вы дали 1000 ₽. Сколько сдачи?`,
          answer: 1000 - total,
          unit: '₽',
          steps: [`Сумма: ${prices.join(' + ')} = ${total}.`, `1000 − ${total} = ${1000 - total}.`],
        };
      },
      (r) => {
        const price = int(r, 15, 95) * 2;
        const count = int(r, 3, 6);
        const other = int(r, 20, 160) * 2;
        const total = price * count + other;
        const paid = Math.ceil(total / 1000) * 1000;
        return {
          prompt: `Вы берёте ${count} ${plural(count, 'пачку', 'пачки', 'пачек')} чая по ${price} ₽ и сыр за ${other} ₽. Вы дали ${paid} ₽. Сколько сдачи?`,
          answer: paid - total,
          unit: '₽',
          steps: [`Чай: ${price} × ${count} = ${price * count}.`, `Всего: ${price * count} + ${other} = ${total}.`, `${paid} − ${total} = ${paid - total}.`],
        };
      },
    ],
  }),
  choiceExercise(
    {
      id: 'life-time',
      title: 'Время в пути',
      description: 'Когда приедем и когда выходить',
      howTo: ['Сначала дойдите до ровного часа, потом прибавьте остаток.'],
      example: { question: 'Выход в 9:40, дорога 35 минут', solution: ['20 минут — до 10:00.', 'Ещё 15 минут.', 'Приедем в 10:15.'] },
    },
    (rng, level) => {
      const hour = int(rng, 7, 18) * 60;
      if (level <= 2) {
        const start = hour + (level === 1 ? int(rng, 0, 6) * 5 : int(rng, 7, 11) * 5);
        const way = level === 1 ? int(rng, 2, 5) * 5 : int(rng, 5, 11) * 5;
        return {
          prompt: `Вы вышли в ${timeText(start)}. Дорога занимает ${way} минут. Когда вы придёте?`,
          ...timeOptions(rng, start + way, [-10, -5, 5, 10, 15, 60]),
          steps: [`${timeText(start)} и ещё ${way} минут — это ${timeText(start + way)}.`],
        };
      }
      const meet = hour + int(rng, 0, 11) * 5;
      const ride = int(rng, level === 3 ? 4 : 7, level === 3 ? 9 : 19) * 5;
      const walk = level >= 4 ? int(rng, 2, 5) * 5 : 0;
      const reserve = level === 5 ? pick(rng, [10, 15, 20]) : 0;
      const start = meet - ride - walk - reserve;
      const total = ride + walk + reserve;
      return {
        prompt: `Встреча в ${timeText(meet)}. Автобус едет ${minutesText(ride)}.${walk ? ` От остановки идти ${walk} минут.` : ''}${reserve ? ` Нужен запас ${reserve} минут.` : ''} Когда самое позднее сесть в автобус?`,
        ...timeOptions(rng, start, [-20, -15, 5, 10, 15, 20, walk ? walk : 25, 60].filter((v, i, a) => a.indexOf(v) === i)),
        steps: [
          ...(total !== ride ? [`Всего нужно: ${[ride, walk, reserve].filter(Boolean).join(' + ')} = ${total} минут.`] : []),
          `Отсчитываем назад от ${timeText(meet)}: получаем ${timeText(start)}.`,
        ],
      };
    },
  ),
  numberExercise('life', {
    id: 'life-discount',
    window: 5,
    title: 'Скидки и доли',
    description: 'Цена со скидкой, счёт на компанию',
    howTo: ['Найдите 10% — это цена без последнего нуля. Остальное собирается из десятых.'],
    example: { question: 'Цена 800 ₽, скидка 20%', solution: ['10% — это 80.', '20% — это 160.', '800 − 160 = 640.'] },
    levels: [
      (r) => {
        const price = int(r, 1, 10) * 200;
        return { prompt: `${pick(r, THINGS)}: цена ${price} ₽, скидка 50%. Сколько платить?`, answer: price / 2, unit: '₽', steps: [`50% — половина: ${price} : 2 = ${price / 2}.`] };
      },
      (r) => {
        const price = int(r, 2, 20) * 100;
        return { prompt: `${pick(r, THINGS)}: цена ${price} ₽, скидка 10%. Сколько платить?`, answer: price - price / 10, unit: '₽', steps: [`10% — это ${price / 10}.`, `${price} − ${price / 10} = ${price - price / 10}.`] };
      },
      (r) => {
        const people = int(r, 2, 6);
        const each = int(r, 12, 60) * 10;
        return { prompt: `Счёт в кафе ${people * each} ₽ делят поровну на ${people} человек. Сколько с каждого?`, answer: each, unit: '₽', steps: [`${people * each} : ${people} = ${each}.`] };
      },
      (r) => {
        const price = int(r, 4, 40) * 100;
        const off = pick(r, [15, 20, 25, 30]);
        const cut = (price * off) / 100;
        return { prompt: `${pick(r, THINGS)}: цена ${price} ₽, скидка ${off}%. Сколько платить?`, answer: price - cut, unit: '₽', steps: [`10% — это ${price / 10}, значит, ${off}% — это ${cut}.`, `${price} − ${cut} = ${price - cut}.`] };
      },
      (r) => {
        const price = int(r, 5, 30) * 200;
        const first = pick(r, [10, 20, 30]);
        const after = (price * (100 - first)) / 100;
        return {
          prompt: `Цена ${price} ₽. Сначала скидка ${first}%, потом по карте ещё 10% от новой цены. Сколько платить?`,
          answer: after - after / 10,
          unit: '₽',
          steps: [`После первой скидки: ${after}.`, `10% от ${after} — это ${after / 10}.`, `${after} − ${after / 10} = ${after - after / 10}. Скидки не складываются: вторая считается от новой цены.`],
        };
      },
    ],
  }),
  choiceExercise(
    {
      id: 'life-price',
      title: 'Что выгоднее',
      description: 'Сравнить упаковки по цене за одинаковый вес',
      howTo: ['Приведите обе упаковки к одному весу, например к килограмму или к 100 граммам.'],
      example: { question: '500 г за 90 ₽ или 1 кг за 170 ₽', solution: ['Килограмм первой: 90 × 2 = 180.', '170 меньше, выгоднее вторая.'] },
    },
    (rng, level) => {
      const weights = byLevel<number[]>(level, [[500, 1000], [200, 400], [250, 1000], [400, 800, 1000], [300, 450, 750, 900]]);
      const [a, b] = sample(rng, weights, 2);
      const base = int(rng, 8, 40) * (level >= 4 ? 2 : 1);
      const per = shuffle(rng, [base, base + int(rng, 2, level >= 4 ? 5 : 8)]);
      // Цена за 100 г → цена упаковки; веса подобраны так, чтобы цены были целыми
      const cost = [a, b].map((w, i) => (w * per[i] * 2) / 100);
      const cheap = per[0] < per[1] ? 0 : 1;
      const packs = [a, b].map((w, i) => `${w} г за ${cost[i]} ₽`);
      return {
        prompt: `${pick(rng, FOODS)}. Какая упаковка выгоднее?`,
        options: [...packs.map((label) => ({ label })), { label: 'Одинаково' }],
        correct: cheap,
        steps: [
          ...[a, b].map((w, i) => `100 г в упаковке ${w} г: ${cost[i]} : ${String(w / 100).replace('.', ',')} = ${per[i] * 2} ₽.`),
          `Выгоднее ${packs[cheap]}.`,
        ],
      };
    },
  ),
  choiceExercise(
    {
      id: 'life-plan',
      title: 'Успеть всё',
      description: 'Прикинуть, сколько времени займут дела',
      howTo: ['Сложите дела, добавьте дорогу и сравните с временем, которое есть.'],
      example: { question: 'Свободно с 12:00 до 14:00, дела на 50 и 45 минут', solution: ['50 + 45 = 95 минут.', 'Есть 120 минут, останется 25.'] },
    },
    (rng, level) => {
      const DEEDS = ['уборка', 'звонок в банк', 'обед', 'стирка', 'магазин', 'почта', 'письма', 'прогулка'];
      const count = byLevel(level, [2, 2, 3, 4, 5]);
      const deeds = sample(rng, DEEDS, count).map((name) => ({ name, m: int(rng, 2, level === 1 ? 6 : 10) * 5 }));
      const road = level >= 4 ? int(rng, 2, 6) * 5 : 0;
      const need = deeds.reduce((s, d) => s + d.m, 0) + road;
      const start = int(rng, 9, 15) * 60 + int(rng, 0, 3) * 15;
      return {
        prompt: `Вы начинаете в ${timeText(start)}. Дела: ${deeds.map((d) => `${d.name} — ${d.m} мин`).join(', ')}${road ? `, дорога — ${road} мин` : ''}. Когда вы закончите?`,
        ...timeOptions(rng, start + need, [-20, -15, -10, 10, 15, 20, 30]),
        steps: [`Всего: ${[...deeds.map((d) => d.m), ...(road ? [road] : [])].join(' + ')} = ${need} мин, то есть ${minutesText(need)}.`, `${timeText(start)} и ещё ${minutesText(need)} — это ${timeText(start + need)}.`],
      };
    },
  ),
];
