import { expect, type Page } from '@playwright/test';
import { initialState, type AppState } from '../src/core/state';
import type { Task } from '../src/core/types';

const KEY = 'brain-function';

/** Открыть приложение с заданным состоянием (по умолчанию — знакомство уже пройдено). */
export async function open(page: Page, patch: Partial<AppState> = {}, path = '/') {
  const state = { ...initialState(), onboarded: true, ...patch };
  await page.addInitScript(
    ([key, value]) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, value);
    },
    [KEY, JSON.stringify(state)] as const,
  );
  await page.goto(`./#${path}`);
}

export const readState = (page: Page): Promise<AppState> =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)!) as AppState, KEY);

export async function currentTask(page: Page): Promise<Task> {
  const { active } = await readState(page);
  if (!active?.task) throw new Error('Нет текущего задания');
  return active.task;
}

const main = (page: Page) => page.getByRole('main');

/** Решает задание на экране через интерфейс: верно или с ошибкой. */
export async function solve(page: Page, task: Task, right = true) {
  const done = page.getByRole('button', { name: /^Готово/ });
  switch (task.kind) {
    case 'number': {
      const value = right ? task.answer : '98765';
      for (const key of value) {
        await page.getByRole('button', { name: key === '/' ? 'Дробная черта' : key, exact: true }).click();
      }
      await page.getByRole('button', { name: 'Проверить', exact: true }).click();
      return;
    }
    case 'choice': {
      const index = right ? task.correct : (task.correct + 1) % task.options.length;
      await page.getByRole('button', { name: task.options[index].label }).first().click();
      return;
    }
    case 'recall': {
      const show = page.getByRole('button', { name: 'Показать', exact: true });
      if (task.mode === 'one-by-one') await show.click();
      else await page.getByRole('button', { name: 'Запомнено, дальше' }).click();
      await expect(done).toBeVisible({ timeout: 15_000 });
      const keys = right ? task.answer : task.answer.map((k) => task.pad.find((p) => p !== k)!);
      for (const key of keys) await main(page).getByRole('button', { name: key, exact: true }).click();
      await done.click();
      return;
    }
    case 'places': {
      await page.getByRole('button', { name: 'Запомнено, дальше' }).click();
      const free = Array.from({ length: task.size }, (_, i) => i).filter((c) => !task.objects.some((o) => o.cell === c));
      for (const [i, o] of task.objects.entries()) {
        const cell = right ? o.cell : free[i];
        await page.getByRole('button', { name: `ряд ${Math.floor(cell / task.cols) + 1}, место ${(cell % task.cols) + 1}`, exact: true }).click();
      }
      await done.click();
      return;
    }
    case 'words': {
      await page.getByRole('button', { name: 'Запомнено, дальше' }).click();
      await page.getByRole('button', { name: 'Вспоминать сейчас' }).click();
      const words = right ? task.words : task.pool ? task.pool.filter((w) => !task.words.includes(w)) : ['ерунда'];
      for (const w of words) {
        if (task.pool) await page.getByRole('button', { name: w, exact: true }).click();
        else {
          await page.getByLabel('Слово', { exact: true }).fill(w);
          await page.keyboard.press('Enter');
        }
      }
      await done.click();
      return;
    }
    case 'cells': {
      const cells = page.locator('button[aria-pressed]');
      const wrong = task.cells.map((_, i) => i).filter((i) => !task.correct.includes(i));
      for (const i of right ? task.correct : wrong.slice(0, 1)) await cells.nth(i).click();
      await done.click();
      return;
    }
    case 'stream': {
      await page.getByRole('button', { name: 'Начать', exact: true }).click();
      if (right) {
        // Нажимаем изнутри страницы: так реакция не зависит от скорости тестовой машины
        await page.evaluate((targets) => {
          const item = () => document.querySelector('[data-testid="stream-item"]');
          let index = 0;
          let last = item();
          const press = () => {
            if (targets.includes(index)) [...document.querySelectorAll('button')].find((b) => b.textContent === 'Есть!')?.click();
          };
          press();
          new MutationObserver(() => {
            const now = item();
            if (!now || now === last) return;
            last = now;
            index++;
            press();
          }).observe(document.body, { childList: true, subtree: true });
        }, task.targets);
      }
      await expect(page.getByText(/^Замечено/)).toBeVisible({ timeout: 60_000 });
      return;
    }
    case 'switch': {
      for (const item of task.items) {
        await page.getByRole('button', { name: item.yes === right ? 'Да' : 'Нет', exact: true }).click();
      }
      return;
    }
    case 'text': {
      if (!task.recall) await page.getByRole('button', { name: 'Прочитано, к вопросам' }).click();
      for (const q of task.questions) {
        await expect(page.getByText(q.question)).toBeVisible();
        const index = right ? q.correct : (q.correct + 1) % q.options.length;
        await page.getByRole('button', { name: q.options[index], exact: true }).click();
      }
      return;
    }
    case 'write': {
      await page.getByLabel('Ваш ответ').fill(right ? task.answer : 'ъъъ');
      await page.keyboard.press('Enter');
      return;
    }
    case 'order': {
      const words = right ? task.answers[0].replace(/[.,!?]/g, '').split(' ') : task.words.slice(0, 1);
      const pool = page.getByRole('group', { name: 'Слова' });
      const used = new Set<number>();
      for (const w of words) {
        const index = task.words.findIndex((x, n) => !used.has(n) && x.toLowerCase() === w.toLowerCase());
        used.add(index);
        await pool.getByRole('button').nth(index).click();
      }
      await page.getByRole('button', { name: 'Проверить', exact: true }).click();
      return;
    }
    case 'fluency': {
      await page.getByRole('button', { name: 'Начать', exact: true }).click();
      const start = (task.letter ?? 'с').toLowerCase();
      const letters = [...'абвгдежзиклмноп'];
      const words = right ? letters.slice(0, task.target).map((l) => `${start}${l}${l}`) : [`${start}он`];
      await page.getByLabel('Слово', { exact: true }).fill(words.join(' '));
      await done.click();
      return;
    }
    case 'open': {
      await page.getByRole('button', { name: 'Ответ готов' }).click();
      if (right) for (const c of task.criteria) await page.getByText(c, { exact: true }).click();
      await page.getByRole('button', { name: 'Записать' }).click();
      return;
    }
  }
}

/** Ничто не вылезает за ширину экрана. */
export async function expectNoOverflow(page: Page, where: string) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra, `горизонтальная прокрутка: ${where}`).toBeLessThanOrEqual(0);
}
