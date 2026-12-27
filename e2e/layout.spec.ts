import { expect, test } from '@playwright/test';
import { ALL_FACTS } from '../src/core/srs';
import type { AppState, SessionRecord } from '../src/core/state';
import { expectNoOverflow, open } from './helpers';

const DAY = 86_400_000;

/** История за месяц — чтобы проверить страницы с настоящим объёмом данных. */
export function busyState(): Partial<AppState> {
  const history: SessionRecord[] = [];
  for (let d = 24; d >= 0; d--) {
    if (d % 4 === 1) continue;
    const n = 12 + ((d * 7) % 9);
    const items = Object.fromEntries(
      ['add-two', 'table', 'w-div', 'mem-words', d % 2 ? 'log-deduction' : 'att-switch'].map((id, i) => [
        id, { n, ok: Math.max(2, n - ((d + i * 3) % 8)), ms: n * (4000 + i * 2500), level: 1 + Math.floor((24 - d) / 8) },
      ]),
    );
    history.push({ id: `s${d}`, daily: true, title: 'Тренировка дня', at: Date.now() - d * DAY - 60_000, ms: (12 + ((d * 5) % 14)) * 60_000, completed: true, items });
  }
  const facts = Object.fromEntries(
    ALL_FACTS.slice(0, 38).map((k, i) => [k, { box: i < 20 ? 4 : 1, due: Date.now() + (i % 3 ? DAY : -DAY), right: 5, wrong: i % 9 === 4 ? 2 : 0, fixing: i % 9 === 4 ? 1 : 0 }]),
  );
  return { history, facts, progress: { 'add-two': { level: 3, passed: 2, auto: true, recent: [] }, 'w-div': { level: 2, passed: 1, auto: true, recent: [] } } };
}

const PAGES = ['/', '/train', '/train/mental', '/train/logic', '/train/reading', '/exercise/log-deduction', '/table', '/table/learn/7', '/table/cards/7-8', '/progress', '/result/s0', '/settings', '/help', '/about'];

for (const theme of ['light', 'dark'] as const) {
  for (const width of [320, 412, 1280]) {
    test(`страницы помещаются: ${width}px, ${theme}`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: width > 900 ? 800 : 780 });
      await open(page, { ...busyState(), settings: { theme, sound: true, timer: true, minutes: 25 } });
      for (const path of PAGES) {
        await page.goto(`./#${path}`);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expectNoOverflow(page, `${path} ${width}`);
        // Кнопки и ссылки не мельче удобного для пальца размера (клетки таблицы 10 × 10 — исключение)
        if (width === 412) {
          const small = await page.evaluate(() =>
            [...document.querySelectorAll<HTMLElement>('main button, main a, nav a')]
              .filter((el) => !el.closest('[class*=grid]') && !el.closest('[class*=bars]'))
              .map((el) => ({ text: el.textContent?.trim() || el.ariaLabel, h: el.getBoundingClientRect().height }))
              .filter((x) => x.h > 0 && x.h < 40),
          );
          expect(small, path).toEqual([]);
        }
        if (process.env.SHOTS && info.project.name === 'mobile' && width !== 320) {
          await page.waitForTimeout(350);
          await page.screenshot({ path: `${process.env.SHOTS}/${width}-${theme}${path.replaceAll('/', '_')}.png`, fullPage: width < 900 });
        }
      }
    });
  }
}
