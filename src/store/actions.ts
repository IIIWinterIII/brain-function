import type { Mark } from '@/core/check';
import type { LevelChange } from '@/core/adaptive';
import { dailyPlan } from '@/core/plan';
import { addTime, advance, finishSession, nextBlock, recordAnswer, startSession } from '@/core/session';
import type { AppState, Block, SessionRecord, Settings } from '@/core/state';
import { clock } from './clock';
import { getState, setState, update } from './store';

const rng = Math.random;

let exitPath = '/';
/** Куда уходить с экрана занятия, когда его больше нет: к итогу или на главную. */
export const getExitPath = (): string => exitPath;

/** Адрес после завершения: итог или главная (если отвечать не начинали). */
const resultPath = (record: SessionRecord | null): string => (record ? `/result/${record.id}` : '/');

export function begin(title: string, blocks: Block[], daily = false): string {
  clock.flush();
  exitPath = '/';
  setState(startSession(getState(), { title, blocks, daily }, Date.now()));
  // Перед занятием из нескольких частей сначала показываем, с чего оно начнётся
  return blocks.length > 1 ? '/session' : (next() ?? '/session');
}

export const beginDaily = (): string =>
  begin('Тренировка дня', dailyPlan(getState(), Date.now()), true);

function commitTime() {
  setState(addTime(getState(), clock.flush()));
}

/** Применяет шаг занятия. Адрес выхода ставим до смены состояния: экран перерисуется сразу. */
function apply(step: { state: AppState; finished: SessionRecord | null; done: boolean }): string | null {
  const placement = getState().active?.blocks[0].source.type === 'placement';
  if (step.done) exitPath = placement ? '/placement' : resultPath(step.finished);
  setState(step.state);
  return step.done ? exitPath : null;
}

/** Следующее задание. Возвращает адрес, если занятие закончилось. */
export function next(): string | null {
  commitTime();
  const step = advance(getState(), rng, Date.now());
  clock.startTask();
  return apply(step);
}

export function skipBlock(): string | null {
  commitTime();
  return apply(nextBlock(getState()));
}

export function answer(mark: Mark): LevelChange {
  const timeMs = clock.taskMs();
  commitTime();
  const result = recordAnswer(getState(), { ...mark, timeMs }, Date.now());
  setState(result.state);
  return result.change;
}

export function finish(): string {
  commitTime();
  const { state, record } = finishSession(getState(), false);
  exitPath = resultPath(record);
  setState(state);
  return exitPath;
}

export const saveTime = commitTime;

export const setSettings = (patch: Partial<Settings>): void =>
  update({ settings: { ...getState().settings, ...patch } });
