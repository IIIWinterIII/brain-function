import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { currentTask, open, readState, solve } from './helpers';

test('перезагрузка посреди занятия ничего не теряет', async ({ page }) => {
  await open(page, {}, '/exercise/w-add');
  await page.getByRole('button', { name: 'Начать упражнение' }).click();
  const before = await currentTask(page);
  await page.reload();
  expect(await currentTask(page)).toEqual(before);
  await solve(page, before, false);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Продолжим?' })).toBeVisible();
  await page.getByRole('button', { name: 'Следующее задание' }).click();
  await expect(page.getByLabel('Ваш ответ')).toBeVisible();
  await page.getByRole('button', { name: 'Пауза' }).click();
  await page.getByRole('button', { name: 'Выйти и вернуться позже' }).click();
  await page.getByRole('button', { name: 'Продолжить' }).click();
  await expect(page.getByLabel('Ваш ответ')).toBeVisible();
});

test('таблица: экзамен целиком, ошибки попадают в повторение', async ({ page }) => {
  test.setTimeout(60_000);
  await open(page, {}, '/table');
  await page.getByRole('button', { name: 'Начать экзамен' }).click();
  for (let i = 0; i < 55; i++) {
    await expect(page.getByText(`${i + 1} из 55`)).toBeVisible();
    const task = await currentTask(page);
    if (task.kind !== 'number') throw new Error('ожидался пример');
    if (i < 2) await page.getByRole('button', { name: 'Не помню' }).click();
    else {
      await page.getByLabel('Ваш ответ').fill(task.answer);
      await page.keyboard.press('Enter');
    }
  }
  await expect(page.getByRole('heading', { name: 'Стоит повторить' })).toBeVisible();
  await expect(page.getByText('53 из 55').first()).toBeVisible();
  await page.getByRole('button', { name: /Повторить ошибки \(2\)/ }).click();
  // Каждый пример нужно решить верно дважды
  for (let i = 0; i < 4; i++) {
    await expect.poll(async () => (await readState(page)).active?.shown).toBe(i + 1);
    await solve(page, await currentTask(page), true);
  }
  await expect(page.getByRole('heading', { level: 1, name: 'Повторение ошибок' })).toBeVisible();
  await expect(page.getByText('4 из 4').first()).toBeVisible();
});

test('таблица: изучение и карточки', async ({ page }) => {
  await open(page, {}, '/table');
  await page.getByRole('button', { name: 'Умножение на 7' }).click();
  await page.getByRole('button', { name: 'Изучать' }).click();
  await expect(page.getByText('7 × 8 = 56')).toBeVisible();
  await page.getByRole('button', { name: 'Карточки' }).click();
  for (let i = 0; i < 10; i++) {
    await page.getByRole('button', { name: 'Показать ответ' }).click();
    await page.getByRole('button', { name: 'Помню' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Все карточки пройдены' })).toBeVisible();
});

test('сложность: рост после стабильных ответов и ручной выбор', async ({ page }) => {
  await open(page, {}, '/exercise/add-single');
  await expect(page.getByRole('button', { name: /Средний/ })).toBeDisabled();
  await page.getByRole('button', { name: 'Начать упражнение' }).click();
  for (let i = 0; i < 8; i++) {
    await expect.poll(async () => (await readState(page)).active?.shown).toBe(i + 1);
    await solve(page, await currentTask(page), true);
  }
  await expect(page.getByText('Дальше — уровень «Лёгкий»')).toBeVisible();
  await page.getByRole('button', { name: 'Пауза' }).click();
  await page.getByRole('button', { name: 'Завершить занятие' }).click();
  await page.goto('./#/exercise/add-single');
  await page.getByRole('button', { name: /Средний/ }).click();
  expect((await readState(page)).progress['add-single']).toMatchObject({ level: 3, auto: false, passed: 1 });
});

test('без таймера показ на память не ограничен', async ({ page }) => {
  await open(page, { settings: { theme: 'system', sound: false, timer: false, minutes: 25, voice: true, checkin: true } }, '/exercise/mem-digits');
  await page.getByRole('button', { name: 'Начать упражнение' }).click();
  await page.waitForTimeout(5000);
  await expect(page.getByRole('button', { name: 'Запомнено, дальше' })).toBeVisible();
  await expect(page.getByText(/Осталось/)).toHaveCount(0);
});

test('пауза останавливает показ', async ({ page }) => {
  await open(page, {}, '/exercise/mem-digits');
  await page.getByRole('button', { name: 'Начать упражнение' }).click();
  await page.getByRole('button', { name: 'Пауза' }).click();
  await page.waitForTimeout(5000);
  await page.getByRole('button', { name: 'Продолжить' }).click();
  await expect(page.getByRole('button', { name: 'Запомнено, дальше' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Готово/ })).toBeVisible({ timeout: 6000 });
});

test('экспорт, сброс и импорт', async ({ page }) => {
  const history = [{ id: 'a1', daily: true, title: 'Тренировка дня', at: Date.now() - 3600_000, ms: 600_000, completed: true, items: { 'add-two': { n: 10, ok: 8, ms: 50_000, level: 2 } } }];
  await open(page, { history }, '/settings');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Сохранить прогресс в файл' }).click();
  const path = await (await download).path();
  expect(JSON.parse(await readFile(path, 'utf8')).state.history).toEqual(history);

  await page.getByRole('button', { name: 'Сбросить прогресс' }).click();
  await page.getByRole('button', { name: 'Сбросить', exact: true }).click();
  expect((await readState(page)).history).toEqual([]);

  await page.locator('input[type=file]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(page.getByText('Это не файл прогресса Brain Function.')).toBeVisible();
  await page.locator('input[type=file]').setInputFiles({ name: 'p.json', mimeType: 'application/json', buffer: await readFile(path) });
  await page.getByRole('button', { name: 'Заменить' }).click();
  await expect(page.getByText('Прогресс загружен.')).toBeVisible();
  expect((await readState(page)).history).toEqual(history);
});

test('после первой загрузки работает без интернета и никуда ничего не отправляет', async ({ page, context }) => {
  const outside: string[] = [];
  page.on('request', (r) => {
    const url = new URL(r.url());
    if (url.protocol.startsWith('http') && url.hostname !== 'localhost') outside.push(r.url());
  });
  await open(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Служба ставит файлы в кэш до активации, но страница подхватывается ею со следующего открытия
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: 'Начать тренировку' }).click();
  await page.getByRole('button', { name: 'Начать', exact: true }).click();
  await solve(page, await currentTask(page), true);
  await expect(page.getByRole('heading', { name: 'Верно' })).toBeVisible();
  expect(outside).toEqual([]);
});

test('манифест пригоден для установки', async ({ page, request }) => {
  await open(page);
  const href = await page.locator('link[rel=manifest]').getAttribute('href');
  const manifest = await (await request.get(href!)).json();
  expect(manifest).toMatchObject({ display: 'standalone', lang: 'ru', short_name: 'Brain Function' });
  for (const icon of manifest.icons) expect((await request.get(icon.src)).status()).toBe(200);
});
