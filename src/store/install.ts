import { useSyncExternalStore } from 'react';

/** Установка на устройство: Chrome на Android присылает событие, которое можно показать по кнопке. */
interface InstallEvent extends Event {
  prompt: () => Promise<unknown>;
}
let event: InstallEvent | null = null;
const listeners = new Set<() => void>();
const set = (value: InstallEvent | null) => {
  event = value;
  listeners.forEach((listener) => listener());
};

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  set(e as InstallEvent);
});
window.addEventListener('appinstalled', () => set(null));

export function useInstall(): (() => void) | null {
  const current = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    () => event,
  );
  if (!current) return null;
  return () => {
    void current.prompt();
    set(null);
  };
}
