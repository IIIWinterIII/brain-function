import { describe, expect, it } from 'vitest';
import { checkCells, checkChoice, checkNumber, checkPlaces, checkRecall, checkStream, checkWords } from '../check';
import { EXERCISES, exercisesOf } from '../catalog';
import { TEXTS } from '../content/texts';
import { SCENES } from '../content/scenes';
import { WORDS } from '../content/words';
import { parseNumber } from '../math';
import { range, seededRng } from '../rng';
import { LEVELS, type ChoiceTask, type NumberTask, type Task } from '../types';
import { mirror, rotate, shapeKey } from './logic';

const RUNS = 300;

function each(id: string, check: (task: Task) => void) {
  const exercise = EXERCISES.find((e) => e.id === id)!;
  for (const level of LEVELS) {
    const rng = seededRng(level * 1000 + id.length);
    for (let i = 0; i < RUNS; i++) check(exercise.generate(rng, level));
  }
}

/** Точное вычисление выражения дробями — независимо от генератора. */
type Frac = [number, number];
function evaluate(text: string): Frac {
  const tokens = text.match(/\d+\/\d+|\d+|[()+−×:]/g)!;
  let i = 0;
  const atom = (): Frac => {
    const t = tokens[i++];
    if (t === '(') {
      const v = sum();
      i++;
      return v;
    }
    const [n, d = '1'] = t.split('/');
    return [Number(n), Number(d)];
  };
  const product = (): Frac => {
    let [n, d] = atom();
    while (tokens[i] === '×' || tokens[i] === ':') {
      const op = tokens[i++];
      const [n2, d2] = atom();
      [n, d] = op === '×' ? [n * n2, d * d2] : [n * d2, d * n2];
    }
    return [n, d];
  };
  const sum = (): Frac => {
    let [n, d] = product();
    while (tokens[i] === '+' || tokens[i] === '−') {
      const sign = tokens[i++] === '+' ? 1 : -1;
      const [n2, d2] = product();
      [n, d] = [n * d2 + sign * n2 * d, d * d2];
    }
    return [n, d];
  };
  const result = sum();
  expect(i).toBe(tokens.length);
  return result;
}
const same = (a: Frac, b: Frac) => a[0] * b[1] === b[0] * a[1];

describe('общие требования ко всем заданиям', () => {
  it.each(EXERCISES.map((e) => e.id))('%s: задание полное, объяснение без сбоев, данные сериализуются', (id) => {
    each(id, (task) => {
      expect(task.exerciseId).toBe(id);
      expect(task.prompt.length).toBeGreaterThan(0);
      expect(task.steps.length).toBeGreaterThan(0);
      const json = JSON.stringify(task);
      expect(json).not.toMatch(/undefined|NaN|null|Infinity/);
      expect(JSON.parse(json)).toEqual(task);
    });
  });

  it('у каждого упражнения есть советы и разобранный пример, коды не повторяются', () => {
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
    for (const e of EXERCISES) {
      expect(e.howTo.length).toBeGreaterThan(0);
      expect(e.example.solution.length).toBeGreaterThan(0);
    }
  });
});

describe('математика', () => {
  const ids = [...exercisesOf('mental'), ...exercisesOf('written')].map((e) => e.id);

  it.each(ids)('%s: ответ совпадает с независимым вычислением', (id) => {
    each(id, (t) => {
      const task = t as NumberTask;
      const answer = parseNumber(task.answer)!;
      expect(answer).not.toBeNull();
      expect(answer[0]).toBeGreaterThanOrEqual(0);
      if (!task.fraction) expect(task.answer).toMatch(/^\d+$/);

      const missing = /^(.+) = (\d+)$/.exec(task.prompt);
      const percent = /^(\d+)% от (\d+)$/.exec(task.prompt);
      const share = /^1\/(\d+) от (\d+)$/.exec(task.prompt);
      const price = /стоила (\d+) ₽\. Скидка (\d+)%/.exec(task.prompt);
      const whole = /^(\d+)% числа — это (\d+)\./.exec(task.prompt);
      if (missing) {
        expect(same(evaluate(missing[1].replace('☐', task.answer)), [Number(missing[2]), 1])).toBe(true);
      } else if (percent) expect(Number(task.answer) * 100).toBe(Number(percent[1]) * Number(percent[2]));
      else if (share) expect(Number(task.answer) * Number(share[1])).toBe(Number(share[2]));
      else if (price) expect(Number(task.answer) * 100).toBe(Number(price[1]) * (100 - Number(price[2])));
      else if (whole) expect(Number(task.answer) * Number(whole[1])).toBe(Number(whole[2]) * 100);
      else expect(same(evaluate(task.prompt), answer), `${task.prompt} = ${task.answer}`).toBe(true);
    });
  });

  it.each(ids)('%s: равенства в объяснении верны', (id) => {
    each(id, (t) => {
      for (const step of t.steps) {
        for (const [, left, right] of step.matchAll(/((?:\d+(?:\/\d+)? [+−×:] )+\d+(?:\/\d+)?) = (\d+)(?![\d/,])/g)) {
          expect(same(evaluate(left), [Number(right), 1]), step).toBe(true);
        }
      }
    });
  });

  it('начальный уровень по-настоящему лёгкий', () => {
    const rng = seededRng(1);
    for (const id of ['add-single', 'sub-simple', 'mul-ten', 'div-simple']) {
      const e = EXERCISES.find((x) => x.id === id)!;
      for (let i = 0; i < 100; i++) {
        expect(Number((e.generate(rng, 1) as NumberTask).answer)).toBeLessThanOrEqual(10);
      }
    }
  });
});

describe('проверка числового ответа', () => {
  it('принимает равные дроби, запятую и пробелы', () => {
    expect(checkNumber('3/2', '6/4').correct).toBe(true);
    expect(checkNumber('36', ' 36 ').correct).toBe(true);
    expect(checkNumber('1/2', '0,5').correct).toBe(true);
    expect(checkNumber('2', '4/2').correct).toBe(true);
  });
  it('не принимает пустое, неверное и деление на ноль', () => {
    for (const bad of ['', '35', 'abc', '3/0', '3/']) expect(checkNumber('36', bad).correct).toBe(false);
  });
});

describe('строгость проверки', () => {
  it('части списка засчитываются от 80%, пропущенная цифра ряда — нет', () => {
    const words = ['а', 'б', 'в', 'г', 'д'];
    const task = { kind: 'words', words } as Extract<Task, { kind: 'words' }>;
    expect(checkWords(task, words.slice(1)).correct).toBe(true);
    expect(checkWords(task, words.slice(2)).correct).toBe(false);
    const recall = { kind: 'recall', answer: words } as Extract<Task, { kind: 'recall' }>;
    expect(checkRecall(recall, ['а', 'б', 'в', 'г', 'а'])).toEqual({ score: 0.8, correct: false });
  });
});

describe('память', () => {
  it.each(['mem-digits', 'mem-sequence', 'mem-back'])('%s: ответ собирается с доступных клавиш', (id) => {
    each(id, (t) => {
      if (t.kind !== 'recall') throw new Error('вид задания');
      expect(t.answer.every((x) => t.pad.includes(x))).toBe(true);
      expect(t.answer).toEqual(id === 'mem-back' ? [...t.items].reverse() : t.items);
      expect(checkRecall(t, t.answer).correct).toBe(true);
      expect(checkRecall(t, []).score).toBe(0);
      expect(checkRecall(t, t.answer.slice(0, -1)).correct).toBe(false);
    });
  });

  it('расположение: фигуры и клетки не повторяются', () => {
    each('mem-visual', (t) => {
      if (t.kind !== 'places') throw new Error('вид задания');
      expect(new Set(t.objects.map((o) => o.cell)).size).toBe(t.objects.length);
      expect(new Set(t.objects.map((o) => o.symbol)).size).toBe(t.objects.length);
      expect(t.objects.every((o) => o.cell < t.size)).toBe(true);
      expect(checkPlaces(t, t.objects.map((o) => o.cell)).correct).toBe(true);
    });
  });

  it('слова: без повторов, порядок, регистр и ё не важны, отметить всё подряд нельзя', () => {
    expect(new Set(WORDS).size).toBe(WORDS.length);
    each('mem-words', (t) => {
      if (t.kind !== 'words') throw new Error('вид задания');
      expect(new Set(t.words).size).toBe(t.words.length);
      expect(checkWords(t, [...t.words].reverse().map((w) => ` ${w.toUpperCase()} `)).correct).toBe(true);
      if (t.pool) {
        expect(t.words.every((w) => t.pool!.includes(w))).toBe(true);
        expect(checkWords(t, t.pool).score).toBe(0);
      }
    });
    const task = { kind: 'words', words: ['костёр'] } as Extract<Task, { kind: 'words' }>;
    expect(checkWords(task, ['костер']).correct).toBe(true);
  });

  it('короткий текст: ответ есть в тексте, остальные варианты — нет', () => {
    each('mem-text', (t) => {
      if (t.kind !== 'text') throw new Error('вид задания');
      const text = t.paragraphs.join(' ');
      expect(text).not.toContain('*');
      for (const q of t.questions) {
        expect(q.options).toHaveLength(4);
        expect(text).toContain(q.options[q.correct]);
        expect(q.explanation).toContain(q.options[q.correct]);
      }
    });
    for (const s of SCENES) for (const slot of s.slots) expect(slot.values.length).toBeGreaterThanOrEqual(4);
  });
});

describe('внимание', () => {
  it.each(['att-digits', 'att-symbols'])('%s: отмечены все искомые знаки и только они', (id) => {
    each(id, (t) => {
      if (t.kind !== 'cells') throw new Error('вид задания');
      const targets = t.prompt.replace(/^Отметьте все (цифры|знаки) /, '').split(' и ');
      expect(t.cells.flatMap((c, i) => (targets.includes(c) ? [i] : []))).toEqual(t.correct);
      expect(t.cells.length % t.cols).toBe(0);
      expect(t.cols).toBeLessThanOrEqual(7);
      expect(checkCells(t, t.correct).correct).toBe(true);
      expect(checkCells(t, range(0, t.cells.length - 1)).correct).toBe(false);
    });
  });

  it('отличия: ровно указанные клетки не совпадают с образцом', () => {
    each('att-diff', (t) => {
      if (t.kind !== 'cells' || !t.reference) throw new Error('вид задания');
      expect(t.cells.flatMap((c, i) => (c !== t.reference![i] ? [i] : []))).toEqual(t.correct);
    });
  });

  it('условие: проверка по тексту задания', () => {
    each('att-condition', (t) => {
      if (t.kind !== 'cells') throw new Error('вид задания');
      const p = t.prompt;
      const more = /больше (\d+)/.exec(p);
      const less = /меньше (\d+)/.exec(p);
      const div = /делятся на (\d+)/.exec(p);
      const sum = /сумма цифр равна (\d+)/.exec(p);
      const test = (n: number) =>
        (!more || n > Number(more[1])) &&
        (!less || n < Number(less[1])) &&
        (!div || n % Number(div[1]) === 0) &&
        (!sum || Math.floor(n / 10) + (n % 10) === Number(sum[1])) &&
        (!/ чётные/.test(p) || n % 2 === 0) &&
        (!/нечётные/.test(p) || n % 2 === 1);
      expect(t.correct.length).toBeGreaterThan(0);
      expect(t.cells.flatMap((c, i) => (test(Number(c)) ? [i] : [])), p).toEqual(t.correct);
    });
  });

  it('поток: цели соответствуют правилу', () => {
    each('att-sustain', (t) => {
      if (t.kind !== 'stream') throw new Error('вид задания');
      const [target, before] = t.prompt.match(/\d/g)!;
      const expected = t.items.flatMap((d, i) => (d === target && (!before || t.items[i - 1] === before) ? [i] : []));
      expect(t.targets).toEqual(expected);
      expect(t.targets.length).toBeGreaterThan(2);
      expect(checkStream(t, t.targets).correct).toBe(true);
    });
  });

  it('переключение: ответ верен, правило действительно меняется', () => {
    const rules: Record<string, (n: number) => boolean> = {
      'Чётное?': (n) => n % 2 === 0,
      'Больше 50?': (n) => n > 50,
      'Есть цифра 3?': (n) => String(n).includes('3'),
    };
    let changed = 0;
    let all = 0;
    each('att-switch', (t) => {
      if (t.kind !== 'switch') throw new Error('вид задания');
      for (const item of t.items) expect(rules[item.rule](Number(item.value))).toBe(item.yes);
      all++;
      if (new Set(t.items.map((i) => i.rule)).size > 1) changed++;
    });
    expect(changed / all).toBeGreaterThan(0.95);
  });
});

describe('логика', () => {
  it.each(exercisesOf('logic').map((e) => e.id))('%s: варианты различаются, верный один', (id) => {
    each(id, (t) => {
      if (t.kind === 'number') {
        expect(t.answer).toMatch(/^\d+$/);
        return;
      }
      const task = t as ChoiceTask;
      const keys = task.options.map((o) => o.label + (o.figure?.cells.map(Number).join('') ?? ''));
      expect(new Set(keys).size).toBe(keys.length);
      expect(task.options.length).toBeGreaterThanOrEqual(3);
      expect(checkChoice(task.correct, task.correct).correct).toBe(true);
      expect(task.options[task.correct]).toBeDefined();
    });
  });

  it('повороты: четыре поворота возвращают фигуру, два отражения тоже', () => {
    const f = { cols: 3, cells: [true, false, false, true, true, false, false, false, false] };
    expect(rotate(rotate(rotate(rotate(f))))).toEqual(f);
    expect(mirror(mirror(f))).toEqual(f);
    // Левый верхний угол при повороте вправо уходит в правый верхний
    expect(rotate({ cols: 2, cells: [true, false, false, false] }).cells).toEqual([false, true, false, false]);
  });

  it('повороты: варианты различаются формой, а не только местом на поле', () => {
    each('log-spatial', (t) => {
      if (t.kind !== 'choice' || !t.figure) return;
      expect(new Set(t.options.map((o) => shapeKey(o.figure!))).size).toBe(t.options.length);
    });
  });

  it('сравнение: ответ следует из подсказок', () => {
    each('log-compare', (t) => {
      const task = t as ChoiceTask;
      const names = task.options.map((o) => o.label);
      const nameOf = (word: string) => names.find((n) => word.startsWith(n.replace(/[ьй]$|(?<=в)ел$/, '').slice(0, 3)))!;
      const above: [string, string][] = [];
      let up = '';
      for (const [, a, rel, b] of task.prompt.matchAll(/(\S+) (выше|ниже|старше|младше|быстрее|медленнее|сильнее|слабее) (\S+?)\./g)) {
        const more = ['выше', 'старше', 'быстрее', 'сильнее'].includes(rel);
        above.push(more ? [nameOf(a), nameOf(b)] : [nameOf(b), nameOf(a)]);
        up = rel;
      }
      expect(up).not.toBe('');
      expect(above).toHaveLength(names.length - 1);
      const order = [names.find((n) => !above.some(([, low]) => low === n))!];
      while (order.length < names.length) order.push(above.find(([hi]) => hi === order[order.length - 1])![1]);
      const index = /втором месте/.test(task.prompt) ? 1 : /низкий|младший|медленный|слабый/.test(task.prompt) ? names.length - 1 : 0;
      expect(task.options[task.correct].label, task.prompt).toBe(order[index]);
    });
  });

  it('дедукция: перебор всех вариантов даёт единственное решение, и оно совпадает с ответом', () => {
    const permutations = (items: string[]): string[][] =>
      items.length <= 1 ? [items] : items.flatMap((x, i) => permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((p) => [x, ...p]));
    const exercise = EXERCISES.find((e) => e.id === 'log-deduction')!;
    for (const level of LEVELS) {
      const rng = seededRng(level);
      for (let i = 0; i < 100; i++) {
        const task = exercise.generate(rng, level) as ChoiceTask;
        const names = task.options.map((o) => o.label);
        const items = /разное: (.+?)\./.exec(task.prompt)![1].split(', ');
        const asked = /Кто выбрал (.+)\?/.exec(task.prompt)![1];
        const clues = [...task.prompt.matchAll(/(\S+) (не выбирал|выбрал) ([^.?]+)\./g)].filter(([, n]) => names.includes(n));
        const fits = permutations(items).filter((p) =>
          clues.every(([, name, verb, what]) => {
            const mine = p[names.indexOf(name)];
            return verb === 'выбрал' ? what.split(' или ').includes(mine) : !what.split(/, | и /).includes(mine);
          }),
        );
        expect(fits, task.prompt).toHaveLength(1);
        expect(names[fits[0].indexOf(asked)]).toBe(names[task.correct]);
      }
    }
  });

  it('числовые головоломки: ответ подходит под все равенства', () => {
    each('log-puzzle', (t) => {
      const task = t as NumberTask;
      const thought = /умножил его на (\d+) и прибавил (\d+)\. Получилось (\d+)/.exec(task.prompt);
      if (thought) {
        expect(Number(task.answer) * Number(thought[1]) + Number(thought[2])).toBe(Number(thought[3]));
        return;
      }
      const asked = /Чему равно (.)\?/.exec(task.prompt)![1];
      const equations = [...task.prompt.matchAll(/([▲●■](?: [+−] [▲●■])+) = (\d+)/g)];
      const solutions = new Set<number>();
      const holds = (list: typeof equations, value: Record<string, number>) =>
        list.every(([, left, right]) => {
          const [first, ...rest] = left.split(' ');
          let total = value[first];
          for (let i = 0; i < rest.length; i += 2) total += (rest[i] === '+' ? 1 : -1) * value[rest[i + 1]];
          return total === Number(right);
        });
      // Сначала равенства без ■: так перебор отсекает почти все пары, не теряя решений
      const withSquare = equations.filter(([, left]) => left.includes('■'));
      const withoutSquare = equations.filter(([, left]) => !left.includes('■'));
      for (let a = 0; a <= 45; a++)
        for (let b = 0; b <= (task.prompt.includes('●') ? 45 : 0); b++) {
          if (!holds(withoutSquare, { '▲': a, '●': b })) continue;
          for (let c = 0; c <= (withSquare.length ? 45 : 0); c++) {
            const value: Record<string, number> = { '▲': a, '●': b, '■': c };
            if (holds(withSquare, value)) solutions.add(value[asked]);
          }
        }
      expect([...solutions], task.prompt).toEqual([Number(task.answer)]);
    });
  });
});

describe('тексты для чтения', () => {
  it('на каждом уровне несколько текстов, вопросы разных типов, варианты различаются', () => {
    for (const level of LEVELS) expect(TEXTS.filter((t) => t.level === level).length).toBeGreaterThanOrEqual(12);
    expect(new Set(TEXTS.map((t) => t.id)).size).toBe(TEXTS.length);
    const types = new Set(TEXTS.flatMap((t) => t.questions.map((q) => q[0])));
    expect(types).toEqual(new Set(['fact', 'main', 'order', 'inference', 'meaning']));
    for (const t of TEXTS) {
      expect(t.questions.length).toBeGreaterThanOrEqual(3);
      expect(t.keyPoints.length).toBeGreaterThanOrEqual(3);
      for (const [type, , options, why] of t.questions) {
        expect(types.has(type)).toBe(true);
        expect(why, t.id).toBeTruthy();
        expect(options).toHaveLength(4);
        expect(new Set(options).size).toBe(4);
      }
    }
  });

  it('правильный вариант сохраняется при перемешивании, тексты не повторяются подряд', () => {
    const exercise = EXERCISES.find((e) => e.id === 'read-text')!;
    const rng = seededRng(5);
    const recent: string[] = [];
    for (let i = 0; i < 12; i++) {
      const task = exercise.generate(rng, 2, { recentTexts: recent });
      if (task.kind !== 'text') throw new Error('вид задания');
      expect(recent.slice(-3)).not.toContain(task.textId);
      recent.push(task.textId);
      const source = TEXTS.find((t) => t.id === task.textId)!;
      task.questions.forEach((q, n) => expect(q.options[q.correct]).toBe(source.questions[n][2][0]));
    }
  });
});
