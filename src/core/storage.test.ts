import { describe, expect, it } from 'vitest';
import { seededRng } from './rng';
import { dailyPlan } from './plan';
import { advance, recordAnswer, startSession } from './session';
import { initialState, type AppState } from './state';
import { BROKEN_KEY, exportState, importState, loadState, sanitizeState, saveState, STORAGE_KEY, type Store } from './storage';

function memoryStore(init: Record<string, string> = {}): Store & { data: Record<string, string> } {
  const data = { ...init };
  return {
    data,
    getItem: (k) => data[k] ?? null,
    setItem: (k, v) => void (data[k] = v),
    removeItem: (k) => void delete data[k],
  };
}

/** Состояние после настоящих занятий, с незаконченной тренировкой. */
function usedState(): AppState {
  const rng = seededRng(8);
  let state = initialState();
  state.onboarded = true;
  for (let s = 0; s < 3; s++) {
    state = startSession(state, { title: 'День', blocks: dailyPlan(state, 1000), daily: true }, 1000 + s);
    for (let i = 0; i < 40; i++) {
      state = advance(state, rng, 2000 + i).state;
      const correct = i % 3 !== 0;
      state = recordAnswer(state, { score: correct ? 1 : 0, correct, timeMs: 2500 }, 2000 + i).state;
    }
  }
  return state;
}

describe('сохранение', () => {
  it('состояние переживает перезапуск без потерь, включая незаконченное занятие', () => {
    const store = memoryStore();
    const state = usedState();
    expect(state.history).toHaveLength(2);
    expect(state.mistakes.length).toBeGreaterThan(0);
    expect(saveState(store, state)).toBe(true);
    expect(loadState(store)).toEqual(state);
  });
  it('повреждённые данные не ломают приложение, а копия сохраняется', () => {
    const store = memoryStore({ [STORAGE_KEY]: '{"version":1,' });
    expect(loadState(store)).toEqual(initialState());
    expect(store.data[BROKEN_KEY]).toBe('{"version":1,');
  });
  it('испорченные части отбрасываются, целые остаются', () => {
    const state = usedState();
    const raw = JSON.parse(JSON.stringify(state));
    raw.settings.minutes = 'много';
    raw.progress['нет-такого'] = { level: 2 };
    raw.progress['add-single'] = { level: 99 };
    raw.history.push({ id: 5 }, null, { id: 'x', title: 'x', at: 1, items: { table: { n: 1, ok: 7 } } });
    raw.mistakes.push({ key: 'x' });
    const clean = sanitizeState(raw);
    expect(clean.settings.minutes).toBe(25);
    expect(clean.progress['нет-такого']).toBeUndefined();
    expect(clean.progress['add-single']).toBeUndefined();
    expect(clean.history).toEqual(state.history);
    expect(clean.mistakes).toEqual(state.mistakes);
  });
  it('переполненное или запрещённое хранилище не приводит к падению', () => {
    const store: Store = {
      getItem: () => { throw new Error('denied'); },
      setItem: () => { throw new Error('quota'); },
      removeItem: () => undefined,
    };
    expect(saveState(store, initialState())).toBe(false);
    expect(loadState(store)).toEqual(initialState());
  });
});

describe('экспорт и импорт', () => {
  it('файл восстанавливает весь прогресс', () => {
    const state = usedState();
    expect(importState(exportState(state, 0))).toEqual({ ...state, active: null });
  });
  it('чужие файлы отклоняются с понятным сообщением', () => {
    expect(() => importState('привет')).toThrow('не JSON');
    expect(() => importState('{"a":1}')).toThrow('не файл прогресса');
    expect(() => importState('{"app":"brain-function","version":9,"state":{}}')).toThrow('другой версии');
  });
});
