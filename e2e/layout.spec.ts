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
  const checkins = Array.from({ length: 24 }, (_, i) => {
    const d = new Date(Date.now() - (24 - i) * DAY);
    return { day: new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), sleep: 1 + ((i * 3) % 5), clarity: 2 + ((i * 3) % 4) };
  });
  const milestones = {
    'add-two': { first: { text: '15 + 21', level: 1, at: Date.now() - 24 * DAY }, best: { text: '68 + 47', level: 3, at: Date.now() - DAY } },
    'mem-digits': { first: { text: 'ряд из 3: 4 1 7', level: 1, at: Date.now() - 20 * DAY }, best: { text: 'ряд из 6: 4 1 7 2 9 5', level: 3, at: Date.now() } },
  };
  const english = {
    lessons: { 'a1-01': { best: 0.9, at: 1 }, 'a1-02': { best: 0.8, at: 1 } },
    words: Object.fromEntries(['hello', 'friend', 'morning', 'teacher'].map((w, i) => [w, { box: i, due: 1, right: 1, wrong: 0, fixing: 0 }])),
  };
  const readings = [{ textId: 'umbrella', due: Date.now() - DAY / 2 }];
  return { checkins, milestones, english, readings, history, facts, progress: { 'add-two': { level: 3, passed: 2, auto: true, recent: [] }, 'w-div': { level: 2, passed: 1, auto: true, recent: [] } } };
}

const PAGES = ['/', '/train', '/train/mental', '/train/logic', '/train/reading', '/exercise/log-deduction', '/table', '/table/learn/7', '/table/cards/7-8', '/progress', '/result/s0', '/train/speech', '/train/life', '/exercise/sp-explain', '/english', '/english/lesson/a1-01', '/english/lesson/b1-12', '/english/words', '/english/verbs', '/placement', '/settings', '/help', '/about'];

for (const theme of ['light', 'dark'] as const) {
  for (const width of [320, 412, 1280]) {
    test(`страницы помещаются: ${width}px, ${theme}`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: width > 900 ? 800 : 780 });
      await open(page, { ...busyState(), settings: { theme, sound: true, timer: true, minutes: 25, voice: true, checkin: true } });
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
