import { describe, expect, it } from 'vitest';
import { initialState, type SessionRecord } from './state';
import { dailySeries, hardest, overallProgress, paceGoal, totals, trend } from './stats';

const NOW = new Date(2026, 11, 27, 15).getTime();
const DAY = 86_400_000;
const record = (daysAgo: number, id: string, n: number, ok: number, level = 1, ms = n * 4000): SessionRecord => ({
  id: `${daysAgo}-${id}`, daily: false, title: '', at: NOW - daysAgo * DAY, ms, completed: true,
  items: { [id]: { n, ok, ms, level } },
});

describe('статистика', () => {
  it('без занятий ничего не выдумывает', () => {
    expect(totals([])).toMatchObject({ sessions: 0, tasks: 0, accuracy: null, averageMs: null });
    expect(trend([], 'mental', 7, NOW).kind).toBe('unknown');
    expect(overallProgress(initialState()).share).toBe(0);
  });
  it('считает итоги', () => {
    expect(totals([record(0, 'add-two', 10, 8), record(1, 'table', 10, 10)])).toEqual({
      sessions: 2, ms: 80_000, tasks: 20, correct: 18, mistakes: 2, accuracy: 0.9, averageMs: 4000,
    });
  });
  it('раскладывает по дням, последний — сегодня', () => {
    const series = dailySeries([record(0, 'table', 5, 5), record(6, 'table', 3, 1), record(7, 'table', 9, 9)], 7, NOW);
    expect(series.map((d) => d.n)).toEqual([3, 0, 0, 0, 0, 0, 5]);
  });
  it('видит рост, снижение и отсутствие изменений', () => {
    expect(trend([record(8, 'add-two', 20, 12), record(1, 'add-two', 20, 18)], 'mental', 7, NOW).kind).toBe('up');
    expect(trend([record(8, 'add-two', 20, 18), record(1, 'add-two', 20, 12)], 'mental', 7, NOW).kind).toBe('down');
    expect(trend([record(8, 'add-two', 20, 18), record(1, 'add-two', 20, 18)], 'mental', 7, NOW).kind).toBe('same');
  });
  it('переход на трудный уровень — рост, даже если точность чуть ниже', () => {
    expect(trend([record(8, 'add-two', 20, 19, 2), record(1, 'add-two', 20, 16, 3)], 'mental', 7, NOW).kind).toBe('up');
  });
  it('при малом числе заданий не делает выводов', () => {
    expect(trend([record(8, 'add-two', 20, 19), record(1, 'add-two', 4, 0)], 'mental', 7, NOW).kind).toBe('unknown');
  });
  it('находит самые трудные упражнения', () => {
    const list = hardest([record(1, 'add-two', 10, 9), record(1, 'w-div', 10, 4), record(1, 'log-word', 10, 7), record(1, 'w-mul', 2, 0)]);
    expect(list.map((x) => x.id)).toEqual(['w-div', 'log-word']);
  });
  it('ориентир по скорости появляется только при стабильной точности', () => {
    expect(paceGoal([record(1, 'add-two', 20, 15)], 'add-two')).toBeNull();
    expect(paceGoal([record(1, 'add-two', 10, 10)], 'add-two')).toBeNull();
    expect(paceGoal([record(1, 'add-two', 20, 19)], 'add-two')).toBeCloseTo(3600);
  });
});
