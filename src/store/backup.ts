import { exportState } from '@/core/storage';
import { SNOOZE_MS } from '@/core/backup';
import { downloadText } from '@/components/download';
import { getState, update } from './store';

/** Сохраняет весь прогресс в файл и запоминает, когда это было. */
export function saveBackup(): void {
  const now = new Date();
  const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  update({ backup: { at: now.getTime(), snoozedUntil: 0 } });
  downloadText(`brain-function-${day}.json`, exportState(getState(), now.getTime()));
}
export const snoozeBackup = (): void =>
  update({ backup: { ...getState().backup, snoozedUntil: Date.now() + SNOOZE_MS } });
