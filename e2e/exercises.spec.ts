import { expect, test } from '@playwright/test';
import { EXERCISES } from '../src/core/catalog';
import type { Level } from '../src/core/types';
import { currentTask, expectNoOverflow, open, readState, solve } from './helpers';

// Каждое упражнение проходим через интерфейс: на первом уровне верно, на пятом — с ошибкой
for (const exercise of EXERCISES) {
  for (const level of [1, 5] as Level[]) {
    test(`${exercise.id}, уровень ${level}`, async ({ page }) => {
      test.setTimeout(80_000);
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.setViewportSize({ width: 360, height: 740 });
      await open(page, { progress: { [exercise.id]: { level, passed: level - 1, auto: true, recent: [] } } }, `/exercise/${exercise.id}`);
      await page.getByRole('button', { name: 'Начать упражнение' }).click();
      await expect(page.getByRole('button', { name: 'Пропустить' })).toBeVisible();
      const task = await currentTask(page);
      expect(task.level).toBe(level);
      await expectNoOverflow(page, exercise.id);
      const right = level === 1;
      await solve(page, task, right);
      const next = page.getByRole('button', { name: 'Дальше', exact: true });
      if (right) await expect(page.getByRole('heading', { name: /^(Верно|Хорошо)/ })).toBeVisible();
      else await expect(page.getByRole('heading', { name: /разберём/i })).toBeVisible();
      await expectNoOverflow(page, `${exercise.id}, разбор`);
      expect((await readState(page)).active!.items[exercise.id]).toMatchObject({ n: 1, ok: right ? 1 : 0 });
      if (!right) await next.click();
      expect(errors).toEqual([]);
    });
  }
}
