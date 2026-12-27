import { expect, test, type Page } from '@playwright/test';
import { currentTask, expectNoOverflow, open, readState, solve } from './helpers';

const DAY = 86_400_000;

/** Решает задания подряд, пока занятие не закончится. */
async function finishAll(page: Page, right: (n: number) => boolean, silent = false) {
  for (let n = 1; n < 60; n++) {
    await expect.poll(async () => { const s = await readState(page); return !s.active || s.active.shown === n; }).toBe(true);
    if (!(await readState(page)).active) return n - 1;
    const task = await currentTask(page);
    await expectNoOverflow(page, `${task.kind}: ${task.prompt}`);
    await solve(page, task, right(n));
    if (silent) continue;
    const next = page.getByRole('button', { name: 'Дальше', exact: true });
    // Короткие верные ответы листаются сами
    if (!right(n) || task.kind === 'text') await next.click();
  }
  throw new Error('занятие не заканчивается');
}

test('английский: урок целиком, ошибка возвращается, слова уходят на повторение', async ({ page }) => {
  test.setTimeout(110_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page, {}, '/english');
  await page.getByRole('button', { name: 'Открыть урок' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Звуки, чтение и приветствие' })).toBeVisible();
  await page.getByRole('button', { name: 'Начать практику' }).click();
  const count = await finishAll(page, (n) => n !== 1);
  const state = await readState(page);
  const { n, ok } = state.history[0].items.english;
  expect(count).toBe(n + 1);
  expect(ok).toBe(n - 1);
  await expect(page.getByText('Урок пройден.')).toBeVisible();
  await page.getByRole('button', { name: 'К курсу английского' }).click();
  await expect(page.getByRole('heading', { name: 'Глагол to be: я есть, ты есть' })).toBeVisible();
  await page.getByRole('link', { name: /Мои слова/ }).click();
  await expect(page.getByText('hello', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('английский: проверка уровня без подсказок', async ({ page }) => {
  test.setTimeout(110_000);
  await open(page, {}, '/english');
  await page.getByRole('button', { name: /Проверка уровня A2/ }).click();
  await expect(page.getByRole('button', { name: 'Не знаю' })).toBeVisible();
  await finishAll(page, (n) => n > 1, true);
  await expect(page.getByText('Уровень освоен')).toBeVisible();
  expect(Object.keys((await readState(page)).english.lessons)).toHaveLength(14);
});

test('английский: глаголы и повторение слов', async ({ page }) => {
  const words = { hello: { box: 1, due: 1, right: 1, wrong: 0, fixing: 0 }, friend: { box: 2, due: 1, right: 2, wrong: 0, fixing: 0 } };
  await open(page, { english: { lessons: {}, words } });
  await page.getByRole('link', { name: /Повторить английские слова/ }).click();
  await page.getByRole('button', { name: 'Повторить', exact: true }).click();
  expect(await finishAll(page, () => true)).toBe(2);
  expect((await readState(page)).english.words.friend.box).toBe(3);
  await page.goto('./#/english/verbs');
  await page.getByRole('button', { name: /Проверить себя/ }).click();
  await solve(page, await currentTask(page), true);
  await expect(page.getByRole('heading', { name: 'Верно' })).toBeVisible();
});

test('английский: голос устройства озвучивает слова и диктант, настройка его выключает', async ({ page }) => {
  await page.addInitScript(() => {
    const said: string[] = [];
    Object.assign(window, { said, SpeechSynthesisUtterance: class { constructor(public text: string) {} } });
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => [{ lang: 'en-US', localService: true, name: 'test' }],
        speak: (u: { text: string }) => said.push(u.text),
        cancel() {}, addEventListener() {}, removeEventListener() {},
      },
    });
  });
  await open(page, {}, '/english/lesson/a1-01');
  await page.getByRole('button', { name: 'Прослушать: friend' }).click();
  expect(await page.evaluate(() => (window as unknown as { said: string[] }).said)).toEqual(['friend']);
  await page.getByRole('button', { name: 'Начать практику' }).click();
  const source = (await readState(page)).active!.blocks[0].source;
  expect(source.type === 'queue' && source.tasks.some((t) => t.kind === 'write' && t.speak)).toBe(true);
  await page.goto('./#/settings');
  await page.getByRole('switch', { name: /Английская речь/ }).click();
  await page.goto('./#/english/lesson/a1-01');
  await expect(page.getByRole('button', { name: /Прослушать/ })).toHaveCount(0);
});

test('подбор уровня: до первой ошибки в каждой серии', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Подобрать', exact: true }).click();
  await page.getByRole('button', { name: 'Начать подбор' }).click();
  await expect(page.getByText('Сложение, 1 из 6')).toBeVisible();
  await solve(page, await currentTask(page), true);
  await expect.poll(async () => (await readState(page)).active?.shown).toBe(2);
  await solve(page, await currentTask(page), true);
  for (let n = 3; n < 9; n++) {
    await expect.poll(async () => (await readState(page)).active?.shown).toBe(n);
    await page.getByRole('button', { name: 'Не знаю' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Начальные уровни подобраны' })).toBeVisible();
  const state = await readState(page);
  expect(state.progress['add-two']).toMatchObject({ level: 2, passed: 1 });
  expect(state.history).toHaveLength(0);
  await page.getByRole('button', { name: 'На главную' }).click();
  await expect(page.getByText('Подобрать начальный уровень?')).toHaveCount(0);
});

test('самочувствие: два касания, график и записи для врача', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page);
  await page.getByRole('group', { name: 'Сон' }).getByRole('button', { name: 'Хорошо' }).click();
  await page.getByRole('group', { name: 'Ясность головы' }).getByRole('button', { name: 'Средне' }).click();
  await expect(page.getByText('Записано.')).toBeVisible();
  expect((await readState(page)).checkins).toMatchObject([{ sleep: 4, clarity: 3 }]);
  await page.goto('./#/progress');
  await page.getByRole('button', { name: 'Скопировать записи для врача' }).click();
  await expect(page.getByText('Скопировано.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('сон 4, ясность 3');
  await page.goto('./#/settings');
  await page.getByRole('switch', { name: /Отметка самочувствия/ }).click();
  await page.goto('./#/');
  await expect(page.getByText('Как вы сегодня?')).toHaveCount(0);
});

test('на следующий день: вопросы по тексту без самого текста', async ({ page }) => {
  await open(page, { readings: [{ textId: 'umbrella', due: Date.now() - DAY / 2 }] });
  await page.getByRole('button', { name: /Вспомнить прочитанное/ }).click();
  await expect(page.getByText('Вы недавно читали: «Зонт»')).toBeVisible();
  await expect(page.getByText('Небо было ясным')).toHaveCount(0);
  await solve(page, await currentTask(page), false);
  await page.getByRole('button', { name: 'Дальше', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Вспомнить прочитанное' })).toBeVisible();
  expect((await readState(page)).readings).toEqual([]);
});

test('напоминание о копии: сохранить или отложить', async ({ page }) => {
  const history = [20, 16, 12, 8, 4].map((d) => ({ id: `h${d}`, daily: true, title: 'День', at: Date.now() - d * DAY, ms: 60_000, completed: true, items: { 'add-two': { n: 5, ok: 5, ms: 9000, level: 1 } } }));
  await open(page, { history });
  const card = page.getByRole('heading', { name: 'Сохранить копию прогресса?' });
  await expect(card).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await download;
  await expect(card).toHaveCount(0);
  await page.reload();
  await expect(card).toHaveCount(0);
});
