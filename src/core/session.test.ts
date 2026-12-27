import { describe, expect, it } from 'vitest';
import { exercisesOf } from './catalog';
import { categoryBlock, dailyPlan } from './plan';
import { taskKey, updateMistakes } from './review';
import { seededRng } from './rng';
import { addTime, advance, checkBlock, examBlock, finishSession, mixPool, nextBlock, recordAnswer, startSession } from './session';
import { initialState, type AppState } from './state';
import type { Outcome } from './types';

const NOW = 1_800_000_000_000;
const DAY = 86_400_000;
const good: Outcome = { score: 1, correct: true, timeMs: 3000 };
const bad: Outcome = { score: 0, correct: false, timeMs: 3000 };

const begin = (state: AppState, blocks = [categoryBlock('mental', 5)]) =>
  startSession(state, { title: 'Тест', blocks }, NOW);

describe('рекомендованная тренировка', () => {
  it('по умолчанию 25 минут: пять частей по пять, как в исходной программе', () => {
    expect(dailyPlan(initialState(), NOW).map((b) => b.title)).toEqual([
      'Устный счёт', 'Таблица умножения', 'Письменная математика', 'Память', 'Логика',
    ]);
  });
  it('учитывает продолжительность и подставляет то, чему уделялось меньше времени', () => {
    const state = initialState();
    state.settings.minutes = 15;
    expect(dailyPlan(state, NOW)).toHaveLength(3);
    state.settings.minutes = 25;
    state.history = [{
      id: 'a', daily: true, title: '', at: NOW - DAY, ms: 1, completed: true,
      items: {
        table: { n: 5, ok: 5, ms: 9000, level: 1 },
        'w-add': { n: 5, ok: 5, ms: 9000, level: 1 },
        'log-word': { n: 5, ok: 5, ms: 9000, level: 1 },
      },
    }];
    const titles = dailyPlan(state, NOW).map((b) => b.title);
    expect(titles).toContain('Концентрация');
    expect(titles).toContain('Чтение и понимание');
  });
});

describe('ход занятия', () => {
  it('полная ежедневная тренировка проходит все части и попадает в историю', () => {
    const rng = seededRng(1);
    let state = startSession(initialState(), { title: 'День', blocks: dailyPlan(initialState(), NOW), daily: true }, NOW);
    expect(state.active?.phase).toBe('intro');
    let answers = 0;
    for (let i = 0; i < 1000; i++) {
      const step = advance(state, rng, NOW + i * 1000);
      state = step.state;
      if (step.done) {
        expect(step.finished?.completed).toBe(true);
        break;
      }
      if (state.active?.phase === 'intro') continue;
      state = addTime(state, 30_000);
      state = recordAnswer(state, i % 5 ? good : bad, NOW + i * 1000).state;
      answers++;
    }
    expect(state.active).toBeNull();
    expect(answers).toBe(50); // 5 частей × 5 минут по полминуты
    const [record] = state.history;
    expect(record.ms).toBe(25 * 60_000);
    expect(Object.values(record.items).reduce((s, t) => s + t.n, 0)).toBe(50);
  });

  it('повторный ответ на то же задание не засчитывается', () => {
    let state = advance(begin(initialState()), seededRng(1), NOW).state;
    state = recordAnswer(state, bad, NOW).state;
    state = recordAnswer(state, good, NOW).state;
    const [totals] = Object.values(state.active!.items);
    expect(totals).toMatchObject({ n: 1, ok: 0 });
  });

  it('пропуск не считается ошибкой', () => {
    const rng = seededRng(1);
    let state = advance(begin(initialState()), rng, NOW).state;
    state = advance(state, rng, NOW).state;
    expect(state.active!.items).toEqual({});
    expect(state.mistakes).toEqual([]);
  });

  it('досрочное завершение сохраняет сделанное, пустое занятие в историю не попадает', () => {
    let state = advance(begin(initialState()), seededRng(1), NOW).state;
    expect(finishSession(state, false).state.history).toEqual([]);
    state = recordAnswer(state, good, NOW).state;
    const { record } = finishSession(state, false);
    expect(record).toMatchObject({ completed: false });
  });

  it('новое занятие не стирает результаты незаконченного', () => {
    let state = advance(begin(initialState()), seededRng(1), NOW).state;
    state = recordAnswer(state, good, NOW).state;
    expect(begin(state).history).toHaveLength(1);
  });

  it('часть можно пропустить', () => {
    const state = begin(initialState(), [categoryBlock('mental', 5), categoryBlock('memory', 5)]);
    const next = nextBlock(state);
    expect(next.state.active?.index).toBe(1);
    expect(nextBlock(next.state).done).toBe(true);
  });

  it('экзамен проходит все 55 примеров по одному разу и запоминает ошибки', () => {
    const rng = seededRng(4);
    let state = begin(initialState(), [examBlock(rng)]);
    const seen = new Set<string>();
    for (;;) {
      const step = advance(state, rng, NOW);
      state = step.state;
      if (step.done) break;
      const task = state.active!.task!;
      if (task.kind !== 'number') throw new Error('вид задания');
      seen.add(task.fact!);
      state = recordAnswer(state, task.fact === '7x8' ? bad : good, NOW).state;
    }
    expect(seen.size).toBe(55);
    expect(state.history[0].exam).toEqual({ kind: 'exam', wrong: ['7x8'] });
    expect(state.history[0].items.table).toMatchObject({ n: 55, ok: 54 });
    expect(checkBlock(rng, [7]).source).toMatchObject({ kind: 'check' });
  });
});

describe('состав общей тренировки', () => {
  it('новичку дают три первых упражнения, успехи открывают следующие', () => {
    const state = initialState();
    expect(mixPool(state, 'mental').map((e) => e.id)).toEqual(['add-single', 'sub-simple', 'add-two-one']);
    state.progress['add-single'] = { level: 2, passed: 1, auto: true, recent: [] };
    expect(mixPool(state, 'mental')).toHaveLength(4);
  });
  it('упражнения чередуются', () => {
    const rng = seededRng(9);
    let state = begin(initialState());
    let last = '';
    for (let i = 0; i < 40; i++) {
      state = advance(state, rng, NOW).state;
      const id = state.active!.task!.exerciseId;
      expect(id).not.toBe(last);
      last = id;
    }
  });
});

describe('повторение ошибок', () => {
  const task = exercisesOf('mental')[0].generate(seededRng(1), 1);

  it('ошибка снимается после двух верных ответов в разные дни', () => {
    let list = updateMistakes([], task, false, NOW);
    expect(list[0]).toMatchObject({ key: taskKey(task), left: 2, due: NOW });
    list = updateMistakes(list, task, true, NOW);
    expect(list[0]).toMatchObject({ left: 1, due: NOW + DAY });
    expect(updateMistakes(list, task, true, NOW + DAY)).toEqual([]);
    expect(updateMistakes(list, task, false, NOW)[0].left).toBe(2);
  });

  it('пример с ошибкой возвращается в том же занятии, но не сразу', () => {
    const rng = seededRng(21);
    let state = begin(initialState());
    state = advance(state, rng, NOW).state;
    const key = taskKey(state.active!.task!);
    state = recordAnswer(state, bad, NOW).state;
    let returned = -1;
    for (let i = 1; i < 40 && returned < 0; i++) {
      state = advance(state, rng, NOW).state;
      if (taskKey(state.active!.task!) === key) returned = i;
      state = recordAnswer(state, good, NOW).state;
    }
    expect(returned).toBeGreaterThanOrEqual(4);
  });

  it('отдельное занятие по ошибкам заканчивается, когда все решены', () => {
    const rng = seededRng(3);
    let state = initialState();
    for (let i = 0; i < 3; i++) {
      state.mistakes = updateMistakes(state.mistakes, exercisesOf('mental')[i].generate(rng, 3), false, NOW);
    }
    state = begin(state, [{ title: 'Ошибки', minutes: null, source: { type: 'mistakes' } }]);
    let count = 0;
    for (; count < 20; count++) {
      const step = advance(state, rng, NOW);
      state = step.state;
      if (step.done) break;
      state = recordAnswer(state, good, NOW).state;
    }
    expect(count).toBe(3);
    expect(state.mistakes.every((m) => m.left === 1)).toBe(true);
  });
});
