import { describe, expect, it } from 'vitest';
import { checkChoice, checkOrder, checkWrite } from '../check';
import { seededRng } from '../rng';
import {
  answerWord, COURSE_LEVELS, COURSE_WORDS, dueWords, fillGap, LESSONS, lessonTasks, letterHint, levelTest, newEnglish, reviewTasks, variants, verbTasks,
} from './course';
import { normalizeEnglish } from './normalize';
import { IRREGULAR } from './verbs';

const russian = /[а-яё]/i;

describe('содержание курса', () => {
  it('уроки заполнены полностью и без опечаток формата', () => {
    expect(LESSONS).toHaveLength(42);
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(42);
    for (const l of LESSONS) {
      expect(l.grammar.length, l.id).toBeGreaterThanOrEqual(3);
      expect(l.words.length, l.id).toBeGreaterThanOrEqual(12);
      expect(l.say.length, l.id).toBeGreaterThanOrEqual(5);
      expect(l.gaps.length, l.id).toBeGreaterThanOrEqual(5);
      expect(l.read.questions.length, l.id).toBeGreaterThanOrEqual(2);
      expect(l.read.text, l.id).not.toMatch(russian);
      for (const w of l.words) {
        expect(w.en, l.id).not.toMatch(russian);
        expect(w.ru, `${l.id} ${w.en}`).toMatch(russian);
      }
      // Одинаковый перевод у двух слов урока сделал бы выбор нечестным
      expect(new Set(l.words.map((w) => w.ru)).size, l.id).toBe(l.words.length);
      for (const s of l.say) {
        expect(s.ru, l.id).toMatch(russian);
        for (const a of s.answers) {
          expect(a, l.id).not.toMatch(russian);
          expect(normalizeEnglish(a).split(' ').sort(), a).toEqual(normalizeEnglish(s.answers[0]).split(' ').sort());
        }
      }
      for (const g of l.gaps) {
        expect(g.text.split('___'), g.text).toHaveLength(2);
        expect(new Set(g.options).size, g.text).toBe(3);
        expect(g.why, g.text).toBeTruthy();
      }
      for (const q of l.read.questions) expect(new Set(q.options).size, q.question).toBe(3);
    }
  });
  it('слова курса и глаголы не повторяются', () => {
    expect(COURSE_WORDS.length).toBeGreaterThan(550);
    expect(new Set(COURSE_WORDS.map((w) => w.en)).size).toBe(COURSE_WORDS.length);
    expect(new Set(IRREGULAR.map((v) => v[0])).size).toBe(IRREGULAR.length);
    for (const v of IRREGULAR) expect(v).toHaveLength(4);
  });
});

describe('задания курса', () => {
  it('каждое задание каждого урока решается верным ответом', () => {
    const rng = seededRng(3);
    for (const lesson of LESSONS) {
      const tasks = lessonTasks(rng, lesson, true);
      expect(tasks.length, lesson.id).toBeGreaterThanOrEqual(20);
      for (const t of [...tasks, ...COURSE_LEVELS.flatMap((l) => (lesson.id.endsWith('01') ? levelTest(rng, l.id) : []))]) {
        if (t.kind === 'choice') {
          expect(checkChoice(t.correct, t.correct).correct).toBe(true);
          expect(new Set(t.options.map((o) => o.label)).size, t.prompt).toBe(t.options.length);
        } else if (t.kind === 'write') {
          expect(checkWrite(t, t.answer).correct, t.answer).toBe(true);
          expect(checkWrite(t, 'zzz').correct).toBe(false);
        } else if (t.kind === 'order') {
          for (const answer of t.answers) {
            const words = answer.replace(/[.,!?]/g, '').split(' ');
            expect(checkOrder(t, words).correct, answer).toBe(true);
            const left = t.words.map((w) => w.toLowerCase());
            for (const w of words) {
              const i = left.indexOf(w.toLowerCase());
              expect(i, `${w} в «${answer}»`).toBeGreaterThanOrEqual(0);
              left.splice(i, 1);
            }
          }
        }
      }
    }
  });
  it('сокращения равны полным формам, порядок слов важен', () => {
    expect(normalizeEnglish("I'm not sure. It won’t rain!")).toBe(normalizeEnglish('I am not sure it will not rain'));
    expect(variants('If it rains, we will stay at home.')).toContain('we will stay at home If it rains');
    expect(variants('I am not busy today.')).toContain('today I am not busy');
    expect(variants('Were you busy last week?')).toHaveLength(1);
  });
  it('подстановка в пропуск и подсказка букв', () => {
    expect(fillGap('I ___ it.', "'ll carry")).toBe("I'll carry it.");
    expect(fillGap('I love ___ music.', '—')).toBe('I love music.');
    expect(letterHint('look for')).toBe('l··· f··');
  });
  it('глаголы: обе формы', () => {
    for (const t of verbTasks(seededRng(1), 50)) expect(checkWrite(t, t.answer).correct).toBe(true);
  });
  it('слова повторяются всё реже, ошибка возвращает слово сразу', () => {
    const t0 = 1_800_000_000_000;
    const minute = 60_000;
    let state = answerWord(newEnglish(), 'book', true, t0);
    expect(dueWords(state, t0)).toHaveLength(0);
    expect(dueWords(state, t0 + 11 * minute).map((w) => w.en)).toEqual(['book']);
    state = answerWord(state, 'book', true, t0 + 11 * minute);
    expect(dueWords(state, t0 + 60 * minute)).toHaveLength(0);
    // Закреплённое слово нужно уже написать
    const later = t0 + 25 * 60 * minute;
    expect(reviewTasks(seededRng(1), state, later, false)[0].kind).toBe('write');
    state = answerWord(state, 'book', false, later);
    expect(reviewTasks(seededRng(1), state, later, false)[0].kind).toBe('choice');
  });
});
