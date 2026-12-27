import { plural } from '@/core/math';

export const percent = (share: number | null): string =>
  share === null ? '—' : `${Math.round(share * 100)}%`;

export function duration(ms: number): string {
  const minutes = Math.round(ms / 60_000);
  if (minutes < 1) return ms > 0 ? 'меньше минуты' : '0 мин';
  if (minutes < 60) return `${minutes} мин`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)} ч${rest ? ` ${rest} мин` : ''}`;
}

export const seconds = (ms: number | null): string =>
  ms === null ? '—' : `${(ms / 1000).toFixed(ms < 9950 ? 1 : 0).replace('.', ',')} с`;

export const clockText = (ms: number): string => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

export const tasksText = (n: number): string => `${n} ${plural(n, 'задание', 'задания', 'заданий')}`;

const dayMonth = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });
const dayTime = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' });
const full = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
const weekday = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' });

export const dateText = (time: number): string => dayMonth.format(time);
export const dateTimeText = (time: number): string => `${dayMonth.format(time)}, ${dayTime.format(time)}`;
export const weekdayText = (time: number): string => weekday.format(time);
export function fullDate(time: number): string {
  const text = full.format(time);
  return text[0].toUpperCase() + text.slice(1);
}

export const cx = (...names: (string | false | null | undefined)[]): string =>
  names.filter(Boolean).join(' ');
