import { describe, expect, it } from 'vitest';
import { findExercise } from '../catalog';
import { checkFluency, checkOpen, checkWrite, mentions, validWords } from '../check';
import { seededRng } from '../rng';
import { LEVELS, type FluencyTask, type Task } from '../types';

function each(id: string, check: (task: Task) => void) {
  for (const level of LEVELS) {
    const rng = seededRng(level * 77);
    for (let i = 0; i < 250; i++) check(findExercise(id)!.generate(rng, level));
  }
}
const nums = (text: string) => [...text.matchAll(/\d+(?::\d\d)?/g)].map((m) => m[0]);
const minutes = (t: string) => Number(t.split(':')[0]) * 60 + Number(t.split(':')[1]);
const answerOf = (t: Task): string => {
  if (t.kind === 'number') return t.answer;
  if (t.kind === 'choice') return t.options[t.correct].label;
  throw new Error('вид задания');
};

describe('жизненные задачи: ответ пересчитан по условию', () => {
  it('касса', () => {
    each('life-change', (t) => {
      const p = t.prompt;
      const tea = /берёте (\d+) .* по (\d+) ₽ и сыр за (\d+) ₽. Вы дали (\d+)/.exec(p);
      const paid = /дали (\d+)/.exec(p);
      const goods = [...p.matchAll(/(\d+) ₽/g)].map((m) => Number(m[1]));
      const expected = tea
        ? Number(tea[4]) - Number(tea[1]) * Number(tea[2]) - Number(tea[3])
        : paid
          ? Number(paid[1]) - goods.slice(0, -1).reduce((a, b) => a + b, 0)
          : goods.reduce((a, b) => a + b, 0);
      expect(Number(answerOf(t)), p).toBe(expected);
      expect(expected).toBeGreaterThanOrEqual(0);
    });
  });
  it('скидки: целые суммы', () => {
    each('life-discount', (t) => {
      const [a, b, c] = nums(t.prompt).map(Number);
      const expected = t.prompt.startsWith('Счёт') ? a / b : c ? (a * (100 - b) * (100 - c)) / 10_000 : (a * (100 - b)) / 100;
      expect(Number(answerOf(t)), t.prompt).toBe(expected);
      expect(Number.isInteger(expected), t.prompt).toBe(true);
    });
  });
  it('время в пути и планы', () => {
    for (const id of ['life-time', 'life-plan']) {
      each(id, (t) => {
        const p = t.prompt.replace(/(\d+) ч (\d+) мин/g, (_, h, m) => `${h * 60 + Number(m)} мин`).replace(/(\d+) ч/g, (_, h) => `${h * 60} мин`);
        const [start, ...rest] = nums(p);
        const sum = rest.reduce((s, n) => s + Number(n), 0);
        expect(minutes(answerOf(t)), t.prompt).toBe(minutes(start) + (p.startsWith('Встреча') ? -sum : sum));
        if (t.kind === 'choice') expect(new Set(t.options.map((o) => o.label)).size).toBe(4);
      });
    }
  });
  it('выгодная упаковка действительно дешевле за тот же вес', () => {
    each('life-price', (t) => {
      if (t.kind !== 'choice') throw new Error('вид задания');
      const per = t.options.slice(0, 2).map((o) => {
        const [w, cost] = o.label.match(/[\d.]+/g)!.map(Number);
        expect(Number.isInteger(cost), o.label).toBe(true);
        return cost / w;
      });
      expect(per[t.correct]).toBeLessThan(per[1 - t.correct]);
    });
  });
});

describe('речь', () => {
  it('варианты не повторяются, письменные ответы засчитываются', () => {
    for (const id of ['sp-word', 'sp-near', 'sp-opposite', 'sp-link']) {
      each(id, (t) => {
        if (t.kind === 'choice') expect(new Set(t.options.map((o) => o.label)).size, t.prompt).toBe(t.options.length);
        if (t.kind === 'write') {
          expect(checkWrite(t, ` ${t.answer.toUpperCase()} `).correct).toBe(true);
          // Описание не должно подсказывать само слово
          expect(mentions(t.prompt.replace('Какое это слово?', ''), t.answer), t.prompt).toBe(false);
        }
      });
    }
  });
  it('поток слов: повторы и чужая буква не считаются', () => {
    const task: FluencyTask = { kind: 'fluency', exerciseId: 'sp-fluency', level: 3, prompt: '', steps: [], letter: 'К', target: 5, limitMs: 1 };
    expect(validWords(task, ['кот', 'Кот', 'дом', 'ключ'])).toEqual(['кот', 'ключ']);
    expect(checkFluency(task, ['кот', 'ключ', 'каша', 'куст']).correct).toBe(true);
    expect(checkFluency(task, ['кот']).correct).toBe(false);
  });
  it('самопроверка: двух третей достаточно', () => {
    expect(checkOpen(2, 3).correct).toBe(true);
    expect(checkOpen(1, 3).correct).toBe(false);
  });
});
