import { describe, expect, it } from 'vitest';
import { seededRng } from './rng';
import {
  ALL_FACTS, answerFact, factTask, factsOf, factsToFix, INTERVALS, isMastered, nextFact, parseFact, type FactMap,
} from './srs';

const NOW = 1_800_000_000_000;
const DAY = 86_400_000;

describe('таблица умножения', () => {
  it('содержит 55 уникальных примеров, для каждого числа — 10', () => {
    expect(new Set(ALL_FACTS).size).toBe(55);
    for (let n = 1; n <= 10; n++) expect(factsOf([n])).toHaveLength(10);
  });
  it('ответ верный в любом порядке множителей', () => {
    const rng = seededRng(3);
    for (const key of ALL_FACTS) {
      for (let i = 0; i < 6; i++) {
        const [a, b] = parseFact(key);
        expect(Number(factTask(rng, key).answer)).toBe(a * b);
      }
    }
  });
});

describe('интервальное повторение', () => {
  it('освоение требует верных ответов в разные дни', () => {
    let f = answerFact(undefined, true, NOW);
    for (let i = 0; i < 20; i++) f = answerFact(f, true, NOW + i);
    expect(f.box).toBe(1);
    f = answerFact(f, true, NOW + INTERVALS[1]);
    expect(isMastered(f)).toBe(false);
    f = answerFact(f, true, NOW + INTERVALS[1] + DAY);
    expect(isMastered(f)).toBe(true);
  });
  it('ошибка возвращает пример, и закрывается двумя верными ответами', () => {
    const good = { box: 4, due: NOW + DAY, right: 9, wrong: 0, fixing: 0 };
    const bad = answerFact(good, false, NOW);
    expect(bad).toMatchObject({ box: 2, fixing: 2, wrong: 1 });
    expect(isMastered(bad)).toBe(false);
    const facts: FactMap = { '6x7': bad };
    expect(factsToFix(facts)).toEqual(['6x7']);
    const once = answerFact(bad, true, NOW);
    expect(once.fixing).toBe(1);
    expect(answerFact(once, true, NOW)).toMatchObject({ fixing: 0, box: 3 });
  });
  it('примеры с ошибками встречаются заметно чаще', () => {
    const rng = seededRng(11);
    const facts: FactMap = {};
    for (const k of ALL_FACTS) facts[k] = { box: 3, due: NOW + DAY, right: 5, wrong: 0, fixing: 0 };
    facts['7x8'] = answerFact(facts['7x8'], false, NOW);
    let hits = 0;
    const recent: string[] = [];
    for (let i = 0; i < 1000; i++) {
      const k = nextFact(rng, facts, [], recent, NOW);
      expect(recent.slice(-3)).not.toContain(k);
      recent.push(k);
      if (k === '7x8') hits++;
    }
    // При равных шансах было бы около 18
    expect(hits).toBeGreaterThan(90);
  });
  it('новые примеры вводятся понемногу и начинаются с простых', () => {
    const rng = seededRng(2);
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) seen.add(nextFact(rng, {}, [], [], NOW));
    expect(seen.size).toBe(6);
    expect([...seen].every((k) => parseFact(k).some((n) => n <= 2 || n === 10))).toBe(true);
  });
  it('выбранные числа ограничивают вопросы', () => {
    const rng = seededRng(2);
    for (let i = 0; i < 100; i++) expect(parseFact(nextFact(rng, {}, [7], [], NOW))).toContain(7);
  });
});
