import { useSyncExternalStore } from 'react';
import { initialState, type AppState } from '@/core/state';
import { loadState, saveState, STORAGE_KEY } from '@/core/storage';

/** Хранилище состояния: одно на приложение, каждое изменение сразу сохраняется на устройстве. */
let state: AppState = loadState(window.localStorage);
let saved = true;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export const getState = (): AppState => state;

export function setState(next: AppState): void {
  if (next === state) return;
  state = next;
  saved = saveState(window.localStorage, state);
  notify();
}

export const update = (patch: Partial<AppState>): void => setState({ ...state, ...patch });

/** Полный сброс прогресса. Настройки остаются: их никто не просил стирать. */
export const resetProgress = (): void =>
  setState({ ...initialState(), onboarded: true, settings: state.settings });

// Приложение открыто в двух вкладках: подхватываем изменения из соседней
window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY) return;
  state = loadState(window.localStorage);
  notify();
});

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useAppState = (): AppState => useSyncExternalStore(subscribe, getState);
/** false — браузер не дал сохранить данные (нет места или приватный режим). */
export const useIsSaved = (): boolean => useSyncExternalStore(subscribe, () => saved);
