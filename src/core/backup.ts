import type { AppState } from './state';

const DAY = 24 * 60 * 60 * 1000;
/** Напоминаем, когда есть что терять и копии давно не было. */
export function backupDue(state: AppState, now: number): boolean {
  const { history, backup } = state;
  if (history.length < 5 || backup.snoozedUntil > now) return false;
  return now - Math.max(backup.at, history[0].at) >= 14 * DAY;
}
export const SNOOZE_MS = 14 * DAY;
