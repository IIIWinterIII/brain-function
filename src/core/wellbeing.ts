import { startOfDay } from './stats';

/** Отметка дня: как спалось и насколько ясная голова, от 1 до 5. */
export interface CheckIn {
  day: number;
  sleep: number;
  clarity: number;
}
export const SLEEP_WORDS = ['Очень плохо', 'Плохо', 'Средне', 'Хорошо', 'Отлично'] as const;
export const CLARITY_WORDS = ['Сильный туман', 'Туман', 'Средне', 'Ясно', 'Очень ясно'] as const;

export const saveCheckIn = (list: readonly CheckIn[], next: CheckIn): CheckIn[] =>
  [...list.filter((c) => c.day !== next.day), next].sort((a, b) => a.day - b.day);

const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null);
/** Меньше стольких дней в группе — сравнивать рано. */
const ENOUGH = 5;

export function checkInSummary(list: readonly CheckIn[], days: number, now: number) {
  const recent = list.filter((c) => c.day >= startOfDay(now, 1 - days));
  const good = recent.filter((c) => c.sleep >= 4).map((c) => c.clarity);
  const bad = recent.filter((c) => c.sleep <= 2).map((c) => c.clarity);
  return {
    count: recent.length,
    sleep: mean(recent.map((c) => c.sleep)),
    clarity: mean(recent.map((c) => c.clarity)),
    /** Средняя ясность после хорошего и плохого сна — только когда дней достаточно. */
    bySleep: good.length >= ENOUGH && bad.length >= ENOUGH ? { good: mean(good)!, bad: mean(bad)! } : null,
  };
}

const one = (n: number) => n.toFixed(1).replace('.', ',');
const day = new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit' });

/** Текст, который можно показать врачу: только записи и средние, без выводов. */
export function checkInText(list: readonly CheckIn[], days: number, now: number): string {
  const { count, sleep, clarity } = checkInSummary(list, days, now);
  if (sleep === null || clarity === null) return '';
  const from = startOfDay(now, 1 - days);
  return [
    `Самочувствие за ${days} дней, самооценка от 1 (плохо) до 5 (отлично).`,
    `Отмечено дней: ${count}. Сон в среднем ${one(sleep)}, ясность головы ${one(clarity)}.`,
    '',
    ...list.filter((c) => c.day >= from).map((c) => `${day.format(c.day)}: сон ${c.sleep}, ясность ${c.clarity}`),
  ].join('\n');
}
