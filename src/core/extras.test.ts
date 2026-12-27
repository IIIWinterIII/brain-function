import { describe, expect, it } from 'vitest';
import { backupDue } from './backup';
import { findExercise } from './catalog';
import { findLesson, isPassed, lessonsOf, lessonTasks, levelTest } from './english/course';
import { growth, updateMilestones } from './milestones';
import { applyPlacement, LADDERS } from './placement';
import { addReading, dueReadings, recallTasks } from './recall';
import { seededRng } from './rng';
import { advance, placementBlock, queueBlock, recordAnswer, startSession } from './session';
import { initialState, type AppState, type Block, type SessionRecord } from './state';
import { sanitizeState } from './storage';
import type { Task } from './types';
import { checkInSummary, checkInText, saveCheckIn } from './wellbeing';
import { startOfDay } from './stats';

const NOW = new Date(2026, 11, 20, 12).getTime();
const DAY = 86_400_000;

/** Проходит занятие до конца; right решает, верен ли ответ. */
function play(state: AppState, block: Block, right: (task: Task, n: number) => boolean) {
  const rng = seededRng(4);
  let now = startSession(state, { title: block.title, blocks: [block] }, NOW);
  let finished: SessionRecord | null = null;
  let count = 0;
  for (;;) {
    const step = advance(now, rng, NOW);
    now = step.state;
    if (step.done) {
      finished = step.finished;
      break;
    }
    count++;
    const correct = right(now.active!.task!, count);
    now = recordAnswer(now, { score: correct ? 1 : 0, correct, timeMs: 1000 }, NOW).state;
    if (count > 200) throw new Error('занятие не заканчивается');
  }
  return { state: now, finished, count };
}

describe('урок английского', () => {
  const lesson = findLesson('a1-02')!;
  const tasks = lessonTasks(seededRng(1), lesson, false);
  const block = () => queueBlock(lesson.title, tasks, { goal: { type: 'lesson', id: lesson.id } });

  it('ошибки повторяются в конце один раз и не портят результат', () => {
    const { state, finished, count } = play(initialState(), block(), (_, n) => n > 2);
    expect(count).toBe(tasks.length + 2);
    expect(finished?.items.english).toMatchObject({ n: tasks.length, ok: tasks.length - 2 });
    expect(finished?.lesson).toBe(lesson.id);
    expect(state.english.lessons[lesson.id].best).toBeCloseTo((tasks.length - 2) / tasks.length);
    expect(isPassed(state.english, lesson.id)).toBe(true);
    // В повторение попали все слова урока, даже те, до которых практика не дошла
    expect(Object.keys(state.english.words)).toHaveLength(lesson.words.length);
  });
  it('лучший результат не ухудшается, плохой урок не засчитан', () => {
    const bad = play(initialState(), block(), () => false).state;
    expect(isPassed(bad.english, lesson.id)).toBe(false);
    const good = play(bad, block(), () => true).state;
    expect(play(good, block(), () => false).state.english.lessons[lesson.id].best).toBe(1);
  });
  it('проверка уровня: без повторов, засчитывает уроки только при 80%', () => {
    const test = () => queueBlock('Проверка', levelTest(seededRng(2), 'A1'), { test: true, goal: { type: 'level', id: 'A1' } });
    const good = play(initialState(), test(), (_, n) => n > 2);
    expect(lessonsOf('A1').every((l) => isPassed(good.state.english, l.id))).toBe(true);
    expect(good.finished?.exam?.kind).toBe('test');
    expect(good.finished?.exam?.wrong).toHaveLength(2);
    const bad = play(initialState(), test(), (_, n) => n % 2 === 0);
    expect(bad.state.english.lessons).toEqual({});
  });
});

describe('подбор уровня', () => {
  it('каждая лесенка идёт до ошибки, статистика не меняется', () => {
    const { state, finished } = play(initialState(), placementBlock(), (t) => t.level <= 3);
    expect(finished).toBeNull();
    expect(state.placement).toEqual({ status: 'done', results: LADDERS.map(() => 3) });
    expect(state.history).toHaveLength(0);
    expect(state.mistakes).toHaveLength(0);
    expect(state.progress['add-two']).toMatchObject({ level: 3, passed: 2 });
    expect(state.progress['add-carry']).toMatchObject({ level: 2, passed: 1 });
  });
  it('все ступени верны — проверка всё равно заканчивается', () => {
    expect(play(initialState(), placementBlock(), () => true)).toMatchObject({ count: 30, state: { placement: { results: [5, 5, 5, 5, 5, 5] } } });
  });
  it('достигнутое не понижается, ручной выбор не меняется', () => {
    const progress = {
      'add-two': { level: 5, passed: 4, auto: true, recent: [true] },
      'sub-two': { level: 1, passed: 1, auto: false, recent: [] },
    } as const;
    const out = applyPlacement({ 'add-two': { ...progress['add-two'], recent: [true] }, 'sub-two': { ...progress['sub-two'], recent: [] } }, [2, 4, 0, 0, 0, 0]);
    expect(out['add-two']).toEqual(progress['add-two']);
    expect(out['sub-two']).toEqual(progress['sub-two']);
  });
  it('все упражнения лесенок существуют', () => {
    for (const l of LADDERS) for (const id of [l.probe, ...l.same, ...l.near]) expect(findExercise(id), id).toBeDefined();
  });
});

describe('вспомнить прочитанное', () => {
  it('вопрос появляется на следующий день и сам пропадает через неделю', () => {
    const list = addReading([], 'umbrella', NOW);
    expect(dueReadings(list, NOW)).toHaveLength(0);
    expect(dueReadings(list, NOW + DAY)).toHaveLength(1);
    expect(dueReadings(list, NOW + 9 * DAY)).toHaveLength(0);
    expect(recallTasks(seededRng(1), list, NOW + DAY)[0]).toMatchObject({ exerciseId: 'read-recall', recall: true, textId: 'umbrella' });
  });
  it('после чтения текст ждёт, после ответа — убирается', () => {
    const read: Block = { title: 'Чтение', minutes: 1, source: { type: 'exercise', exerciseId: 'read-text' } };
    let state = startSession(initialState(), { title: 'Чтение', blocks: [read] }, NOW);
    state = advance(state, seededRng(1), NOW).state;
    state = recordAnswer(state, { score: 1, correct: true, timeMs: 1 }, NOW).state;
    expect(state.readings).toHaveLength(1);
    const block = queueBlock('Вспомнить', recallTasks(seededRng(1), state.readings, NOW + DAY), { once: true });
    const done = play(state, block, () => false);
    expect(done.count).toBe(1);
    expect(done.state.readings).toHaveLength(0);
    expect(done.finished?.items['read-recall']).toMatchObject({ n: 1, ok: 0 });
  });
});

describe('было и стало', () => {
  it('первое задание сохраняется, показываются только более трудные', () => {
    const task = (level: 1 | 3, prompt: string): Task => ({ kind: 'number', exerciseId: 'add-two', level, prompt, answer: '1', steps: [] });
    let all = updateMilestones({}, task(1, '15 + 21'), true, 1);
    expect(growth(all)).toEqual([]);
    all = updateMilestones(all, task(3, '68 + 47'), false, 2);
    expect(growth(all)).toEqual([]);
    all = updateMilestones(all, task(3, '68 + 47'), true, 3);
    all = updateMilestones(all, task(1, '10 + 11'), true, 4);
    expect(growth(all)).toMatchObject([{ id: 'add-two', first: { text: '15 + 21' }, best: { text: '68 + 47' } }]);
  });
});

describe('самочувствие', () => {
  const day = (ago: number) => startOfDay(NOW, -ago);
  it('одна отметка в день, сравнение по сну — только когда дней достаточно', () => {
    let list = saveCheckIn([], { day: day(0), sleep: 1, clarity: 1 });
    list = saveCheckIn(list, { day: day(0), sleep: 5, clarity: 4 });
    expect(list).toEqual([{ day: day(0), sleep: 5, clarity: 4 }]);
    for (let i = 1; i <= 4; i++) list = saveCheckIn(list, { day: day(i), sleep: 4, clarity: 4 });
    expect(checkInSummary(list, 30, NOW).bySleep).toBeNull();
    for (let i = 5; i <= 9; i++) list = saveCheckIn(list, { day: day(i), sleep: 2, clarity: 2 });
    expect(checkInSummary(list, 30, NOW)).toMatchObject({ count: 10, clarity: 3, bySleep: { good: 4, bad: 2 } });
    expect(checkInText(list, 30, NOW)).toContain('20.12: сон 5, ясность 4');
    expect(checkInText([], 30, NOW)).toBe('');
  });
});

describe('защита данных', () => {
  const record = (at: number): SessionRecord => ({ id: String(at), daily: true, title: 'День', at, ms: 1, completed: true, items: { table: { n: 1, ok: 1, ms: 1, level: 1 } } });
  it('напоминание о копии: не сразу и не чаще раза в две недели', () => {
    const state = initialState();
    state.history = [15, 10, 8, 6].map((d) => record(NOW - d * DAY));
    expect(backupDue(state, NOW)).toBe(false);
    state.history.push(record(NOW - DAY));
    expect(backupDue(state, NOW)).toBe(true);
    expect(backupDue({ ...state, backup: { at: 0, snoozedUntil: NOW + 1 } }, NOW)).toBe(false);
    expect(backupDue({ ...state, backup: { at: NOW - DAY, snoozedUntil: 0 } }, NOW)).toBe(false);
  });
  it('прогресс из прошлой версии приложения сохраняется полностью', () => {
    // Ровно те поля, которые были до курса английского и остальных новых разделов
    const old = {
      version: 1,
      onboarded: true,
      settings: { theme: 'dark', sound: false, timer: true, minutes: 15 },
      progress: { 'add-two': { level: 3, passed: 2, auto: true, recent: [true, false] } },
      facts: { '6x7': { box: 3, due: 5, right: 4, wrong: 1, fixing: 0 } },
      mistakes: [{ key: 'k', left: 1, due: 5, task: { kind: 'number', exerciseId: 'add-two', level: 1, prompt: '1 + 1', answer: '2', steps: [] } }],
      recentTexts: ['umbrella'],
      history: [record(NOW)],
      active: null,
    };
    const state = sanitizeState(JSON.parse(JSON.stringify(old)));
    expect(state).toMatchObject(old);
    expect(state.settings).toMatchObject({ voice: true, checkin: true });
    expect(state.english).toEqual({ lessons: {}, words: {} });
    expect(state.placement.status).toBe('new');
  });
  it('новые данные переживают сохранение, испорченные отбрасываются', () => {
    const lesson = findLesson('a1-01')!;
    const state = play(initialState(), queueBlock('Урок', lessonTasks(seededRng(1), lesson, false), { goal: { type: 'lesson', id: lesson.id } }), () => true).state;
    state.checkins = [{ day: startOfDay(NOW), sleep: 3, clarity: 4 }];
    state.readings = addReading([], 'umbrella', NOW);
    state.placement = { status: 'done', results: [1, 2, 3, 4, 5, 0] };
    state.milestones = updateMilestones({}, { kind: 'number', exerciseId: 'add-two', level: 1, prompt: '15 + 21', answer: '36', steps: [] }, true, NOW);
    state.backup = { at: 5, snoozedUntil: 6 };
    const raw = JSON.parse(JSON.stringify(state));
    expect(sanitizeState(raw)).toEqual(state);
    raw.checkins.push({ day: 1, sleep: 9, clarity: 1 }, null);
    raw.english.lessons['нет'] = { best: 1 };
    raw.english.words['нет'] = { box: 1 };
    raw.milestones['нет'] = {};
    expect(sanitizeState(raw)).toEqual(state);
  });
  it('незаконченный урок продолжается после перезагрузки', () => {
    const tasks = lessonTasks(seededRng(1), findLesson('b1-01')!, true);
    let state = startSession(initialState(), { title: 'Урок', blocks: [queueBlock('Урок', tasks)] }, NOW);
    state = advance(state, seededRng(1), NOW).state;
    expect(sanitizeState(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });
});
