import { expect, test } from '@playwright/test';
import { currentTask, open, readState, solve } from './helpers';

test('первый запуск: знакомство, предупреждение, главная', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Дальше' }).click();
  await page.getByRole('button', { name: 'Дальше' }).click();
  await expect(page.getByRole('heading', { name: 'Это не медицинский инструмент' })).toBeVisible();
  await page.getByRole('button', { name: 'Дальше' }).click();
  await page.getByRole('button', { name: '15', exact: true }).click();
  await page.getByRole('button', { name: 'Начать' }).click();
  await expect(page.getByRole('heading', { name: 'Тренировка на сегодня' })).toBeVisible();
  await expect(page.getByText('15 мин', { exact: true })).toBeVisible();
  // До первого занятия статистики нет — и выдуманной тоже
  await expect(page.getByText('решено верно')).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Тренировка на сегодня' })).toBeVisible();
});

test('все разделы открываются без ошибок', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await open(page);
  const nav = page.getByRole('navigation');
  await nav.getByRole('link', { name: 'Тренировки' }).click();
  for (const name of ['Устный счёт', 'Таблица умножения', 'Письменная математика', 'Память', 'Концентрация', 'Логика', 'Чтение и понимание', 'Речь', 'Жизненные задачи']) {
    await page.getByRole('link', { name: new RegExp(name) }).click();
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    await page.getByRole('link', { name: 'Назад' }).click();
  }
  await nav.getByRole('link', { name: 'Английский' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Английский' })).toBeVisible();
  await nav.getByRole('link', { name: 'Прогресс' }).click();
  await expect(page.getByRole('heading', { name: 'Здесь появятся ваши результаты' })).toBeVisible();
  await nav.getByRole('link', { name: 'Настройки' }).click();
  await page.getByRole('link', { name: /О приложении/ }).click();
  await expect(page.getByText('не ставит диагноз')).toBeVisible();
  expect(errors).toEqual([]);
});

test('тренировка дня: части, ответы с клавиатуры, досрочное завершение, итог', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Начать тренировку' }).click();
  await expect(page.getByRole('heading', { name: 'Устный счёт' })).toBeVisible();
  await page.getByRole('button', { name: 'Начать', exact: true }).click();
  for (let i = 1; i <= 3; i++) {
    const task = await currentTask(page);
    if (task.kind !== 'number') throw new Error('ожидался пример');
    await page.keyboard.type(task.answer);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Верно' })).toBeVisible();
    // Следующий пример появляется сам
    await expect.poll(async () => (await readState(page)).active?.shown).toBe(i + 1);
  }
  await page.getByRole('button', { name: 'Пауза' }).click();
  await page.getByRole('button', { name: 'Пропустить эту часть' }).click();
  await expect(page.getByRole('heading', { name: 'Таблица умножения' })).toBeVisible();
  await page.getByRole('button', { name: 'Пауза' }).click();
  await page.getByRole('button', { name: 'Завершить занятие' }).click();
  await expect(page.getByText('3 из 3').first()).toBeVisible();
  await expect(page.getByText('100%')).toBeVisible();
  await page.getByRole('button', { name: 'На главную' }).click();
  await expect(page.getByRole('heading', { name: 'Последние результаты' })).toBeVisible();
});

test('ошибка: решение, похожий пример, повтор не портит статистику', async ({ page }) => {
  await open(page, {}, '/exercise/add-two');
  await page.getByRole('button', { name: 'Начать упражнение' }).click();
  const task = await currentTask(page);
  await solve(page, task, false);
  await expect(page.getByRole('heading', { name: 'Разберём решение' })).toBeVisible();
  await expect(page.getByText(task.steps[0])).toBeVisible();
  await page.getByRole('button', { name: 'Похожий пример' }).click();
  await expect(page.getByText(/^Ответ: \d+\.$/)).toBeVisible();
  await page.getByRole('button', { name: 'Решить снова' }).click();
  await solve(page, task, true);
  await expect(page.getByText('Это был повтор, в статистику он не идёт.')).toBeVisible();
  const state = await readState(page);
  expect(state.active!.items['add-two']).toMatchObject({ n: 1, ok: 0 });
  expect(state.mistakes).toHaveLength(1);
});
