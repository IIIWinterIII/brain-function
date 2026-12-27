import { categoryOf, categoryTitle } from './catalog';
import type { AppState, Block } from './state';
import type { CategoryId } from './types';

const DAY = 24 * 60 * 60 * 1000;
export const BLOCK_MINUTES = 5;
const ORDER: readonly CategoryId[] = [
  'mental',
  'table',
  'written',
  'memory',
  'logic',
  'attention',
  'reading',
  'speech',
  'life',
];

export const categoryBlock = (category: CategoryId, minutes: number): Block => ({
  title: categoryTitle(category),
  minutes,
  source: category === 'table' ? { type: 'table', numbers: [] } : { type: 'category', category },
});

/**
 * Рекомендованная тренировка: части по 5 минут. Устный счёт есть всегда,
 * остальное — то, чему за две недели уделялось меньше времени.
 */
export function dailyPlan(state: AppState, now: number): Block[] {
  const count = Math.max(1, Math.round(state.settings.minutes / BLOCK_MINUTES));
  const spent = new Map<CategoryId, number>();
  for (const record of state.history) {
    if (now - record.at > 14 * DAY) continue;
    for (const [id, totals] of Object.entries(record.items)) {
      const category = categoryOf(id);
      if (category) spent.set(category, (spent.get(category) ?? 0) + totals.ms);
    }
  }
  const others = ORDER.slice(1)
    .map((category, i) => ({ category, i, ms: spent.get(category) ?? 0 }))
    .sort((a, b) => a.ms - b.ms || a.i - b.i)
    .slice(0, count - 1)
    .map((x) => x.category);
  return ORDER.filter((c) => c === 'mental' || others.includes(c)).map((c) =>
    categoryBlock(c, BLOCK_MINUTES),
  );
}
