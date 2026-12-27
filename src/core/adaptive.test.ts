import { describe, expect, it } from 'vitest';
import { chooseLevel, newProgress, unlockedLevel, updateProgress, type ExerciseProgress } from './adaptive';

const run = (start: ExerciseProgress, scores: number[], window = 8) =>
  scores.reduce((p, s) => updateProgress(p, s === 1, window).progress, start);

describe('адаптивная сложность', () => {
  it('начинает с первого уровня', () => {
    expect(newProgress().level).toBe(1);
  });
  it('повышает уровень на один после стабильных ответов', () => {
    expect(run(newProgress(), Array(7).fill(1)).level).toBe(1);
    const p = run(newProgress(), Array(8).fill(1));
    expect(p).toMatchObject({ level: 2, passed: 1, recent: [] });
  });
  it('одна ошибка из восьми не мешает расти, половина ошибок — мешает', () => {
    expect(run(newProgress(), [1, 1, 0, 1, 1, 1, 1, 1]).level).toBe(2);
    expect(run(newProgress(), [1, 0, 1, 0, 1, 0, 1, 0]).level).toBe(1);
  });
  it('снижает уровень после трёх промахов из четырёх, но не ниже первого', () => {
    const at3: ExerciseProgress = { level: 3, passed: 2, auto: true, recent: [] };
    expect(run(at3, [0, 0]).level).toBe(3);
    expect(run(at3, [0, 1, 0, 0])).toMatchObject({ level: 2, passed: 2 });
    expect(run(newProgress(), Array(20).fill(0)).level).toBe(1);
  });
  it('никогда не прыгает через уровень', () => {
    let p = newProgress();
    for (let i = 0; i < 200; i++) {
      const next = updateProgress(p, i % 7 !== 0, 5).progress;
      expect(Math.abs(next.level - p.level)).toBeLessThanOrEqual(1);
      p = next;
    }
    expect(p.level).toBe(5);
  });
  it('открытые уровни не закрываются при снижении', () => {
    const p: ExerciseProgress = { level: 4, passed: 3, auto: true, recent: [] };
    expect(unlockedLevel(p)).toBe(5);
    expect(unlockedLevel(run(p, Array(12).fill(0)))).toBe(5);
  });
  it('ручной выбор: только открытые уровни, автоматика его не меняет, прохождение засчитывается', () => {
    const manual = chooseLevel(newProgress(), 5);
    expect(manual).toMatchObject({ level: 2, auto: false });
    expect(run(manual, Array(10).fill(0)).level).toBe(2);
    const passed = run(manual, Array(8).fill(1));
    expect(passed).toMatchObject({ level: 2, passed: 2 });
    expect(unlockedLevel(passed)).toBe(4);
    expect(chooseLevel(passed, null).auto).toBe(true);
  });
});
