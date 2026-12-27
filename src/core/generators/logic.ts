import { int, pick, range, sample, shuffle, type Rng } from '../rng';
import type { ChoiceOption, ChoiceTask, Exercise, Figure, Level } from '../types';
import { byLevel, numberExercise, shuffleOptions, type NumberDraft } from './helpers';

/* ---------- Числовые последовательности ---------- */

function sequenceTask(items: number[], rule: string[]): NumberDraft {
  return {
    prompt: `${items.slice(0, -1).join(', ')}, ☐`,
    answer: items[items.length - 1],
    steps: [...rule, `Следующее число: ${items[items.length - 1]}.`],
  };
}

function build(first: number, count: number, next: (prev: number, i: number) => number): number[] {
  const out = [first];
  while (out.length < count) out.push(next(out[out.length - 1], out.length));
  return out;
}

const sequences: Exercise = numberExercise('logic', {
  id: 'log-sequence',
  window: 6,
  title: 'Числовые ряды',
  description: 'Найти правило и продолжить ряд',
  howTo: [
    'Посмотрите, на сколько отличаются соседние числа.',
    'Если разница меняется — ищите правило в самих разницах или проверьте умножение.',
  ],
  example: { question: '3, 7, 11, 15, ☐', solution: ['Разница каждый раз 4.', '15 + 4 = 19.'] },
  levels: [
    (r) => {
      const step = pick(r, [1, 2, 3, 5, 10]);
      return sequenceTask(build(int(r, 1, 10), 5, (p) => p + step), [`Каждое число больше предыдущего на ${step}.`]);
    },
    (r) => {
      const step = int(r, 3, 9);
      if (r() < 0.5) {
        return sequenceTask(build(int(r, 2, 25), 5, (p) => p + step), [`Каждое число больше предыдущего на ${step}.`]);
      }
      return sequenceTask(build(int(r, 50, 90), 5, (p) => p - step), [`Каждое число меньше предыдущего на ${step}.`]);
    },
    (r) => {
      if (r() < 0.5) {
        const k = pick(r, [2, 3]);
        return sequenceTask(build(int(r, 1, 4), 5, (p) => p * k), [`Каждое число умножаем на ${k}.`]);
      }
      const start = int(r, 1, 3);
      return sequenceTask(build(int(r, 1, 12), 6, (p, i) => p + start + i - 1), [
        `Разница растёт на единицу: ${range(start, start + 4).join(', ')}.`,
      ]);
    },
    (r) => {
      if (r() < 0.5) {
        const [a, b] = [int(r, 5, 12), int(r, 1, 4)];
        return sequenceTask(build(int(r, 3, 15), 7, (p, i) => (i % 2 ? p + a : p - b)), [
          `Действия чередуются: прибавить ${a}, затем вычесть ${b}.`,
        ]);
      }
      const [s1, s2] = [int(r, 2, 5), int(r, 6, 10)];
      const odd = build(int(r, 1, 9), 4, (p) => p + s1);
      const even = build(int(r, 20, 40), 3, (p) => p + s2);
      return sequenceTask(range(0, 6).map((i) => (i % 2 ? even[(i - 1) / 2] : odd[i / 2])), [
        'Здесь два ряда, идущих через одно число.',
        `Первый: ${odd.slice(0, -1).join(', ')} — шаг ${s1}.`,
        `Второй: ${even.join(', ')} — шаг ${s2}.`,
      ]);
    },
    (r) => {
      const type = int(r, 0, 2);
      if (type === 0) {
        const items = [int(r, 1, 5), int(r, 2, 7)];
        while (items.length < 7) items.push(items[items.length - 1] + items[items.length - 2]);
        return sequenceTask(items, ['Каждое число — сумма двух предыдущих.']);
      }
      if (type === 1) {
        const add = int(r, 0, 6);
        const from = int(r, 1, 4);
        return sequenceTask(range(from, from + 5).map((n) => n * n + add), [
          'Разницы — нечётные числа подряд, значит в основе квадраты: 1, 4, 9, 16…',
          add ? `К каждому квадрату прибавлено ${add}.` : 'Числа умножены сами на себя.',
        ]);
      }
      const plus = int(r, 1, 4);
      return sequenceTask(build(int(r, 1, 5), 6, (p) => p * 2 + plus), [
        `Каждое число удваиваем и прибавляем ${plus}.`,
      ]);
    },
  ],
});

/* ---------- Закономерности ---------- */

const SHAPES = ['●', '▲', '■', '◆', '★'];

function patternTask(rng: Rng, level: Level): Pick<ChoiceTask, 'prompt' | 'row' | 'options' | 'correct' | 'steps'> {
  if (level <= 3) {
    // Узор задан схемой: одинаковые цифры — одинаковые фигуры
    const scheme = pick(rng, byLevel(level, [['01'], ['012', '001', '011'], ['0110', '0012', '0121'], [], []]) as string[]);
    const shapes = sample(rng, SHAPES, 4);
    const at = (i: number) => shapes[Number(scheme[i % scheme.length])];
    const length = scheme.length * 2 + int(rng, 1, scheme.length);
    const answer = at(length);
    const { options, correct } = shuffleOptions(
      rng,
      [answer, ...shapes.filter((s) => s !== answer)].map((label) => ({ label })),
    );
    return {
      prompt: 'Какая фигура следующая?',
      row: [...range(0, length - 1).map(at), '?'],
      options,
      correct,
      steps: [`Повторяется группа: ${[...scheme].map((c) => shapes[Number(c)]).join(' ')}.`, `Дальше идёт ${answer}.`],
    };
  }
  if (level === 4) {
    const a = int(rng, 2, 6);
    const b = int(rng, 0, 5);
    const f = (x: number) => a * x + b;
    const [x1, x2, x3] = sample(rng, range(2, 9), 3);
    const answer = f(x3);
    const wrong = [...new Set([answer + a, answer - a, answer + 1, answer - 1, x3 + (f(x1) - x1)])].filter(
      (n) => n !== answer && n > 0,
    );
    const { options, correct } = shuffleOptions(
      rng,
      [answer, ...sample(rng, wrong, 3)].map((n) => ({ label: String(n) })),
    );
    return {
      prompt: `Числа связаны одним правилом: ${x1} → ${f(x1)}, ${x2} → ${f(x2)}. Чему соответствует ${x3}?`,
      options,
      correct,
      steps: [
        `Правило: умножить на ${a}${b ? ` и прибавить ${b}` : ''}.`,
        `Проверяем: ${x1} × ${a}${b ? ` + ${b}` : ''} = ${f(x1)}.`,
        `${x3} × ${a}${b ? ` + ${b}` : ''} = ${answer}.`,
      ],
    };
  }
  for (;;) {
    const d = pick(rng, [3, 4, 6, 7, 8, 9]);
    const good = sample(rng, range(2, 12), 4).map((k) => k * d);
    const odd = int(rng, 2 * d, 12 * d);
    if (!isOddOneOut(good, odd, d)) continue;
    const { options, correct } = shuffleOptions(rng, [odd, ...good].map((n) => ({ label: String(n) })));
    return {
      prompt: 'Четыре числа делятся на одно и то же число больше двух. Какое число лишнее?',
      options,
      correct,
      steps: [`${good.join(', ')} делятся на ${d}.`, `${odd} на ${d} не делится.`],
    };
  }
}

/** Лишнее число должно определяться однозначно, каким бы делителем ни проверяли. */
function isOddOneOut(good: readonly number[], odd: number, divisor: number): boolean {
  if (odd % divisor === 0) return false;
  const all = [...good, odd];
  return range(3, 120).every((d) => {
    const missing = all.filter((n) => n % d !== 0);
    return missing.length !== 1 || missing[0] === odd;
  });
}

/* ---------- Логические задачи: следует или нет ---------- */

const PEOPLE = [
  { name: 'Игорь', gen: 'Игоря' },
  { name: 'Антон', gen: 'Антона' },
  { name: 'Павел', gen: 'Павла' },
  { name: 'Олег', gen: 'Олега' },
  { name: 'Роман', gen: 'Романа' },
  { name: 'Денис', gen: 'Дениса' },
  { name: 'Максим', gen: 'Максима' },
  { name: 'Сергей', gen: 'Сергея' },
];
const GROUPS = [
  { one: 'сотрудник отдела', many: 'сотрудники отдела', gen: 'сотрудников отдела' },
  { one: 'член клуба', many: 'члены клуба', gen: 'членов клуба' },
  { one: 'житель дома', many: 'жители дома', gen: 'жителей дома' },
  { one: 'участник похода', many: 'участники похода', gen: 'участников похода' },
  { one: 'студент группы', many: 'студенты группы', gen: 'студентов группы' },
  { one: 'игрок команды', many: 'игроки команды', gen: 'игроков команды' },
];
const HABITS = [
  { sg: 'ходит в бассейн', pl: 'ходят в бассейн' },
  { sg: 'играет в шахматы', pl: 'играют в шахматы' },
  { sg: 'пьёт кофе', pl: 'пьют кофе' },
  { sg: 'читает газеты', pl: 'читают газеты' },
  { sg: 'ездит на велосипеде', pl: 'ездят на велосипеде' },
  { sg: 'знает английский', pl: 'знают английский' },
  { sg: 'носит очки', pl: 'носят очки' },
  { sg: 'встаёт рано', pl: 'встают рано' },
];

type Verdict = 'Да' | 'Нет' | 'Нельзя сказать точно';
const VERDICTS: readonly Verdict[] = ['Да', 'Нет', 'Нельзя сказать точно'];
type Schema = 'all-yes' | 'none-no' | 'all-back' | 'all-not' | 'some' | 'chain-yes' | 'chain-no' | 'chain-back' | 'chain-not';

const SCHEMAS: Record<Level, readonly Schema[]> = {
  1: ['all-yes', 'none-no'],
  2: ['all-yes', 'none-no', 'all-not'],
  3: ['all-back', 'all-not', 'some', 'none-no'],
  4: ['chain-yes', 'chain-no', 'all-back', 'some'],
  5: ['chain-yes', 'chain-no', 'chain-back', 'chain-not'],
};

function deductionTask(rng: Rng, level: Level) {
  const schema = pick(rng, SCHEMAS[level]);
  const { name } = pick(rng, PEOPLE);
  const [g, g2] = sample(rng, GROUPS, 2);
  const h = pick(rng, HABITS);
  const all = `Все ${g.many} ${h.pl}.`;
  const link = `Все ${g.many} — ${g2.many}.`;
  const link2 = `Все ${g2.many} ${h.pl}.`;
  const asksHabit = `Верно ли, что ${name} ${h.sg}?`;
  const asksGroup = `Верно ли, что ${name} — ${g.one}?`;
  const table: Record<Schema, [string, Verdict, string[]]> = {
    'all-yes': [`${all} ${name} — ${g.one}. ${asksHabit}`, 'Да', [`Правило действует для всех, а ${name} — ${g.one}.`, 'Значит, оно действует и здесь.']],
    'none-no': [`Никто из ${g.gen} не ${h.sg}. ${name} — ${g.one}. ${asksHabit}`, 'Нет', ['«Никто» — значит ни один человек без исключений.', `${name} — ${g.one}, поэтому ответ «Нет».`]],
    'all-back': [`${all} ${name} ${h.sg}. ${asksGroup}`, 'Нельзя сказать точно', [`Сказано, что все ${g.many} ${h.pl}. Но это могут делать и другие люди.`, 'Обратное утверждение само по себе не следует.']],
    'all-not': [`${all} ${name} не ${h.sg}. ${asksGroup}`, 'Нет', [`Если бы ${name} входил в эту группу, на него действовало бы правило «все».`, 'Но правило не выполняется, значит, он не из этой группы.']],
    some: [`Некоторые ${g.many} ${h.pl}. ${name} — ${g.one}. ${asksHabit}`, 'Нельзя сказать точно', ['«Некоторые» — это не «все».', `${name} может быть среди них, а может и не быть.`]],
    'chain-yes': [`${link} ${link2} ${name} — ${g.one}. ${asksHabit}`, 'Да', [`${name} — ${g.one}, значит, и ${g2.one}.`, `Все ${g2.many} ${h.pl}, значит, и он тоже.`]],
    'chain-no': [`${link} Никто из ${g2.gen} не ${h.sg}. ${name} — ${g.one}. ${asksHabit}`, 'Нет', [`${name} — ${g.one}, значит, и ${g2.one}.`, `Никто из ${g2.gen} не ${h.sg}, значит, и он нет.`]],
    'chain-back': [`${link} ${link2} ${name} ${h.sg}. ${asksGroup}`, 'Нельзя сказать точно', ['Правила ведут только в одну сторону: от группы к привычке.', 'По привычке нельзя уверенно определить группу.']],
    'chain-not': [`${link} ${link2} ${name} не ${h.sg}. ${asksGroup}`, 'Нет', [`Раз он не ${h.sg}, он не ${g2.one}.`, `А все ${g.many} — ${g2.many}. Значит, он и не ${g.one}.`]],
  };
  const [prompt, verdict, steps] = table[schema];
  return { prompt, options: VERDICTS.map((label) => ({ label })), correct: VERDICTS.indexOf(verdict), steps };
}

/* ---------- Сравнение ---------- */

const RELATIONS = [
  { more: 'выше', less: 'ниже', most: 'самый высокий', least: 'самый низкий' },
  { more: 'старше', less: 'младше', most: 'самый старший', least: 'самый младший' },
  { more: 'быстрее', less: 'медленнее', most: 'самый быстрый', least: 'самый медленный' },
  { more: 'сильнее', less: 'слабее', most: 'самый сильный', least: 'самый слабый' },
];

function compareTask(rng: Rng, level: Level) {
  const people = sample(rng, PEOPLE, byLevel(level, [3, 3, 4, 4, 5]));
  const rel = pick(rng, RELATIONS);
  // people идут от большего к меньшему; соседние пары задают порядок однозначно
  const pairs = people.slice(1).map((lower, i) => {
    const upper = people[i];
    return level >= 2 && rng() < 0.5
      ? `${lower.name} ${rel.less} ${upper.gen}`
      : `${upper.name} ${rel.more} ${lower.gen}`;
  });
  const facts = level >= 3 ? shuffle(rng, pairs) : pairs;
  const asks = [
    { text: `Кто ${rel.most}?`, index: 0 },
    { text: `Кто ${rel.least}?`, index: people.length - 1 },
    ...(level >= 4
      ? [{ text: `Кто на втором месте, если начинать с того, кто ${rel.most}?`, index: 1 }]
      : []),
  ];
  const ask = pick(rng, asks);
  const mixed = shuffle(rng, people);
  return {
    prompt: `${facts.join('. ')}. ${ask.text}`,
    options: mixed.map((p) => ({ label: p.name })),
    correct: mixed.indexOf(people[ask.index]),
    steps: [
      'Выстроим всех в один ряд, соединяя подсказки.',
      `От «${rel.more}» к «${rel.less}»: ${people.map((p) => p.name).join(' → ')}.`,
      `Ответ: ${people[ask.index].name}.`,
    ],
  };
}

/* ---------- Математические головоломки ---------- */

function thinkNumber(r: Rng, max: number): NumberDraft {
  const x = int(r, 2, max);
  const k = int(r, 2, 5);
  const p = int(r, 1, 15);
  return {
    prompt: `Я задумал число, умножил его на ${k} и прибавил ${p}. Получилось ${x * k + p}. Какое число я задумал?`,
    answer: x,
    steps: [
      'Идём с конца и делаем всё наоборот.',
      `${x * k + p} − ${p} = ${x * k}.`,
      `${x * k} : ${k} = ${x}.`,
    ],
  };
}

const puzzles: Exercise = numberExercise('logic', {
  id: 'log-puzzle',
  window: 6,
  title: 'Числовые головоломки',
  description: 'Узнать, какое число скрыто за фигурой',
  howTo: ['Начните с равенства, где только одна неизвестная фигура.', 'Найденное значение подставьте дальше.'],
  example: { question: '▲ + ▲ = 10, ▲ + ● = 12. Чему равно ●?', solution: ['▲ = 10 : 2 = 5.', '● = 12 − 5 = 7.'] },
  levels: [
    (r) => {
      const a = int(r, 1, 10);
      return { prompt: `▲ + ▲ = ${2 * a}. Чему равно ▲?`, answer: a, steps: [`Две одинаковые фигуры дают ${2 * a}.`, `Одна — половина: ${a}.`] };
    },
    (r) => {
      const [a, b] = [int(r, 2, 10), int(r, 1, 12)];
      return {
        prompt: `▲ + ▲ = ${2 * a}, ▲ + ● = ${a + b}. Чему равно ●?`,
        answer: b,
        steps: [`▲ = ${2 * a} : 2 = ${a}.`, `● = ${a + b} − ${a} = ${b}.`],
      };
    },
    (r) => {
      if (r() < 0.4) return thinkNumber(r, 10);
      const [a, b, c] = [int(r, 2, 10), int(r, 2, 12), int(r, 2, 12)];
      return {
        prompt: `▲ + ▲ + ▲ = ${3 * a}, ▲ + ● = ${a + b}, ● + ■ = ${b + c}. Чему равно ■?`,
        answer: c,
        steps: [`▲ = ${3 * a} : 3 = ${a}.`, `● = ${a + b} − ${a} = ${b}.`, `■ = ${b + c} − ${b} = ${c}.`],
      };
    },
    (r) => {
      if (r() < 0.4) return thinkNumber(r, 25);
      const b = int(r, 2, 15);
      const a = b + int(r, 1, 12);
      return {
        prompt: `▲ + ● = ${a + b}, ▲ − ● = ${a - b}. Чему равно ▲?`,
        answer: a,
        steps: [
          `Сложим равенства: ● исчезает, остаётся ▲ + ▲ = ${a + b} + ${a - b} = ${2 * a}.`,
          `▲ = ${2 * a} : 2 = ${a}.`,
        ],
      };
    },
    (r) => {
      const [a, b, c] = [int(r, 3, 20), int(r, 3, 20), int(r, 3, 20)];
      const total = a + b + c;
      return {
        prompt: `▲ + ● = ${a + b}, ● + ■ = ${b + c}, ▲ + ■ = ${a + c}. Чему равно ▲?`,
        answer: a,
        steps: [
          `Сложим всё: каждая фигура встречается дважды, всего ${2 * total}.`,
          `Значит, ▲ + ● + ■ = ${total}.`,
          `Убираем ● + ■: ${total} − ${b + c} = ${a}.`,
        ],
      };
    },
  ],
});

/* ---------- Дедукция: кто что выбрал ---------- */

const ITEM_SETS = [
  ['чай', 'кофе', 'сок', 'морс', 'какао'],
  ['футбол', 'плавание', 'бокс', 'теннис', 'хоккей'],
  ['суп', 'плов', 'салат', 'рыбу', 'омлет'],
  ['гитару', 'барабаны', 'скрипку', 'флейту', 'рояль'],
];

export interface Clue {
  person: number;
  items: number[];
  yes: boolean;
}

/** Рассуждение исключением. Возвращает ход мыслей или null, если подсказок не хватает. */
function solveClues(clues: readonly Clue[], names: readonly string[], items: readonly string[]) {
  const n = names.length;
  const can = names.map(() => new Set(range(0, n - 1)));
  const steps: string[] = [];
  for (const clue of clues) {
    if (clue.yes) for (const i of range(0, n - 1)) if (!clue.items.includes(i)) can[clue.person].delete(i);
    if (!clue.yes) for (const i of clue.items) can[clue.person].delete(i);
  }
  const done = new Set<number>();
  const settle = (p: number, item: number, why: string) => {
    done.add(p);
    steps.push(why);
    can[p] = new Set([item]);
    can.forEach((set, other) => {
      if (other !== p) set.delete(item);
    });
  };
  while (done.size < n) {
    const person = range(0, n - 1).find((p) => !done.has(p) && can[p].size === 1);
    if (person !== undefined) {
      const item = [...can[person]][0];
      settle(person, item, `${names[person]}: остаётся только «${items[item]}».`);
      continue;
    }
    const item = range(0, n - 1).find((i) => {
      const who = can.flatMap((set, p) => (set.has(i) ? [p] : []));
      return who.length === 1 && !done.has(who[0]);
    });
    if (item === undefined) return null;
    const who = can.findIndex((set) => set.has(item));
    settle(who, item, `«${items[item]}» подходит только одному: ${names[who]}.`);
  }
  return steps;
}

function whoChoseTask(rng: Rng, level: Level) {
  const n = byLevel(level, [3, 3, 4, 4, 5]);
  const names = sample(rng, PEOPLE, n).map((p) => p.name);
  const items = sample(rng, pick(rng, ITEM_SETS), n);
  const owner = shuffle(rng, range(0, n - 1)); // owner[p] — что выбрал p
  const negatives: Clue[] = names.flatMap((_, p) =>
    range(0, n - 1).filter((i) => i !== owner[p]).map((i) => ({ person: p, items: [i], yes: false })),
  );
  const either: Clue[] = names.map((_, p) => ({
    person: p,
    items: shuffle(rng, [owner[p], pick(rng, range(0, n - 1).filter((i) => i !== owner[p]))]),
    yes: true,
  }));
  const start: Clue[] = [];
  if (level === 1 || level === 3) {
    const p = int(rng, 0, n - 1);
    start.push({ person: p, items: [owner[p]], yes: true });
  }
  const pool = shuffle(rng, level >= 4 ? [...sample(rng, either, 2), ...negatives] : negatives).filter(
    (c) => !start.some((s) => s.person === c.person),
  );
  let clues = [...start];
  for (const clue of pool) {
    if (solveClues(clues, names, items)) break;
    clues.push(clue);
  }
  // Убираем лишние подсказки, без которых задача всё равно решается
  for (const clue of shuffle(rng, clues)) {
    const rest = clues.filter((c) => c !== clue);
    if (!start.includes(clue) && solveClues(rest, names, items)) clues = rest;
  }
  const list = (indexes: number[]) => {
    const words = indexes.map((i) => items[i]);
    return words.length > 1 ? `${words.slice(0, -1).join(', ')} и ${words[words.length - 1]}` : words[0];
  };
  // Все «не выбирал» об одном человеке собираем в одну фразу — так условие короче
  const facts = names.flatMap((name, p) => {
    const mine = clues.filter((c) => c.person === p);
    const not = mine.filter((c) => !c.yes).flatMap((c) => c.items);
    return [
      ...mine.filter((c) => c.yes).map((c) => `${name} выбрал ${c.items.map((i) => items[i]).join(' или ')}`),
      ...(not.length ? [`${name} не выбирал ${list(not)}`] : []),
    ];
  });
  // Спрашиваем не о том, что уже сказано прямо
  const told = clues.filter((c) => c.yes && c.items.length === 1).map((c) => c.person);
  const target = pick(rng, range(0, n - 1).filter((p) => !told.includes(p)));
  return {
    prompt: `${names.join(', ')} выбрали разное: ${items.join(', ')}. ${shuffle(rng, facts).join('. ')}. Кто выбрал ${items[owner[target]]}?`,
    options: names.map((label) => ({ label })),
    correct: target,
    steps: solveClues(clues, names, items) ?? [],
  };
}

/* ---------- Пространственное мышление ---------- */

const COMPASS = ['на север', 'на восток', 'на юг', 'на запад'];
const TURNS = [
  { text: 'повернули направо', by: 1 },
  { text: 'повернули налево', by: 3 },
  { text: 'развернулись кругом', by: 2 },
];

function turnsTask(rng: Rng, count: number) {
  const start = int(rng, 0, 3);
  let dir = start;
  const texts: string[] = [];
  const steps = [`Сначала вы идёте ${COMPASS[start]}.`];
  for (let i = 0; i < count; i++) {
    const turn = pick(rng, count === 1 ? TURNS.slice(0, 2) : TURNS);
    dir = (dir + turn.by) % 4;
    texts.push(turn.text);
    steps.push(`Вы ${turn.text} — теперь идёте ${COMPASS[dir]}.`);
  }
  return {
    prompt: `Вы идёте ${COMPASS[start]}. Вы ${texts.join(', затем ')}. Куда вы идёте теперь?`,
    options: COMPASS.map((label) => ({ label: label[0].toUpperCase() + label.slice(1) })),
    correct: dir,
    steps,
  };
}

export function rotate({ cols, cells }: Figure): Figure {
  return {
    cols,
    cells: cells.map((_, i) => cells[(cols - 1 - (i % cols)) * cols + Math.floor(i / cols)]),
  };
}
export function mirror({ cols, cells }: Figure): Figure {
  return {
    cols,
    cells: cells.map((_, i) => cells[Math.floor(i / cols) * cols + (cols - 1 - (i % cols))]),
  };
}
/** Форма фигуры без учёта того, в каком месте поля она стоит. */
export function shapeKey({ cols, cells }: Figure): string {
  const filled = cells.flatMap((on, i) => (on ? [[Math.floor(i / cols), i % cols]] : []));
  const top = Math.min(...filled.map(([r]) => r));
  const left = Math.min(...filled.map(([, c]) => c));
  return filled.map(([r, c]) => `${r - top}:${c - left}`).join(' ');
}

function rotationTask(rng: Rng, level: Level) {
  const cols = level === 3 ? 3 : 4;
  const move = level === 3
    ? { text: 'повернуть на четверть оборота вправо', apply: rotate }
    : level === 4
      ? pick(rng, [
          { text: 'повернуть на пол-оборота', apply: (f: Figure) => rotate(rotate(f)) },
          { text: 'повернуть на четверть оборота влево', apply: (f: Figure) => rotate(rotate(rotate(f))) },
        ])
      : { text: 'повернуть на четверть оборота вправо, а затем отразить в зеркале слева направо', apply: (f: Figure) => mirror(rotate(f)) };
  for (;;) {
    // Связная фигура: наращиваем клетки от случайной
    const filled = new Set([int(rng, 0, cols * cols - 1)]);
    while (filled.size < cols + 1 + (level === 5 ? 1 : 0)) {
      const c = pick(rng, [...filled]);
      const next = pick(rng, [c % cols ? c - 1 : c, c % cols < cols - 1 ? c + 1 : c, c - cols, c + cols]);
      if (next >= 0 && next < cols * cols) filled.add(next);
    }
    const figure: Figure = { cols, cells: range(0, cols * cols - 1).map((i) => filled.has(i)) };
    const turns = [figure, rotate(figure), rotate(rotate(figure)), rotate(rotate(rotate(figure)))];
    const all = [...turns, ...turns.map(mirror)];
    // Берём только полностью несимметричные формы: тогда варианты различаются самой фигурой
    if (new Set(all.map(shapeKey)).size < 8) continue;
    const right = move.apply(figure);
    const wrong = sample(rng, all.filter((f) => shapeKey(f) !== shapeKey(right)), 3);
    const { options, correct } = shuffleOptions(
      rng,
      [right, ...wrong].map<ChoiceOption>((f) => ({ label: '', figure: f })),
    );
    options.forEach((o, i) => (o.label = `Вариант ${i + 1}`));
    return {
      prompt: `Какой станет фигура, если её ${move.text}?`,
      figure,
      options,
      correct,
      steps: [
        'Выберите одну заметную клетку, например в углу, и следите только за ней.',
        level === 4 && move.text.includes('пол-оборота')
          ? 'При пол-обороте верх становится низом, а левая сторона — правой.'
          : move.text.includes('влево')
            ? 'При повороте влево верхняя сторона становится левой.'
            : 'При повороте вправо верхняя сторона становится правой.',
        ...(level === 5 ? ['Затем зеркало меняет местами левую и правую стороны.'] : []),
        `Верный ответ — вариант ${correct + 1}.`,
      ],
    };
  }
}

/* ---------- Сборка ---------- */

type ChoiceDraft = Omit<ChoiceTask, 'kind' | 'exerciseId' | 'level'>;

function choiceExercise(
  info: Omit<Exercise, 'category' | 'window' | 'repeatMistakes' | 'generate'>,
  make: (rng: Rng, level: Level) => ChoiceDraft,
): Exercise {
  return {
    ...info,
    category: 'logic',
    window: 6,
    repeatMistakes: true,
    generate: (rng, level) => ({ ...make(rng, level), kind: 'choice', exerciseId: info.id, level }),
  };
}

export const logicExercises: Exercise[] = [
  sequences,
  choiceExercise(
    {
      id: 'log-pattern',
      title: 'Закономерности',
      description: 'Понять правило и найти продолжение или лишнее',
      howTo: ['Найдите группу, которая повторяется, или действие, которое связывает числа.'],
      example: { question: '● ▲ ● ▲ ● ?', solution: ['Повторяется пара ● ▲.', 'После ● идёт ▲.'] },
    },
    patternTask,
  ),
  choiceExercise(
    {
      id: 'log-compare',
      title: 'Сравнение',
      description: 'Выстроить порядок по подсказкам',
      howTo: ['Записывайте порядок в строку: кто больше — левее.', 'Можно пользоваться бумагой.'],
      example: {
        question: 'Олег выше Дениса. Денис выше Романа. Кто самый высокий?',
        solution: ['Олег → Денис → Роман.', 'Самый высокий — Олег.'],
      },
    },
    compareTask,
  ),
  choiceExercise(
    {
      id: 'log-word',
      title: 'Логические задачи',
      description: 'Определить, следует ли вывод из условий',
      howTo: [
        'Опирайтесь только на то, что сказано, а не на догадки.',
        '«Все», «некоторые» и «никто» — разные вещи.',
      ],
      example: {
        question: 'Все жители дома пьют кофе. Павел пьёт кофе. Живёт ли он в этом доме?',
        solution: ['Кофе пьют не только жители дома.', 'Ответ: нельзя сказать точно.'],
      },
    },
    deductionTask,
  ),
  puzzles,
  choiceExercise(
    {
      id: 'log-spatial',
      title: 'Пространство',
      description: 'Направления и повороты фигур',
      howTo: ['Представьте, что поворачиваетесь сами.', 'У фигуры следите за одной заметной клеткой.'],
      example: {
        question: 'Вы идёте на север и поворачиваете направо. Куда вы идёте?',
        solution: ['Справа от севера — восток.', 'Вы идёте на восток.'],
      },
    },
    (rng, level) => (level <= 2 ? turnsTask(rng, level === 1 ? 1 : int(rng, 2, 3)) : rotationTask(rng, level)),
  ),
  choiceExercise(
    {
      id: 'log-deduction',
      title: 'Кто что выбрал',
      description: 'Дедукция: исключить лишнее и прийти к ответу',
      howTo: ['Нарисуйте таблицу: люди по строкам, предметы по столбцам.', 'Вычёркивайте невозможное, пока не останется одно.'],
      example: {
        question: 'Олег и Роман выбрали чай и кофе. Олег не выбирал чай. Кто выбрал чай?',
        solution: ['Олегу остаётся кофе.', 'Значит, чай выбрал Роман.'],
      },
    },
    whoChoseTask,
  ),
];

