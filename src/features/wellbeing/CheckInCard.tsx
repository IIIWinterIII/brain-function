import { useState } from 'react';
import { startOfDay } from '@/core/stats';
import { CLARITY_WORDS, saveCheckIn, SLEEP_WORDS } from '@/core/wellbeing';
import { getState, update } from '@/store/store';
import { Card } from '@/components/ui';
import css from './wellbeing.module.scss';

function Scale({ title, words, value, onChange }: { title: string; words: readonly string[]; value: number | null; onChange: (n: number) => void }) {
  return (
    <div className={css.scale} role="group" aria-label={title}>
      <p>
        <strong>{title}</strong>
        <span>{value ? words[value - 1] : ''}</span>
      </p>
      <div>
        {words.map((word, i) => (
          <button key={word} type="button" aria-label={word} aria-pressed={value === i + 1} onClick={() => onChange(i + 1)}>
            {i + 1}
          </button>
        ))}
      </div>
      <p className={css.ends} aria-hidden>
        <span>{words[0]}</span>
        <span>{words[4]}</span>
      </p>
    </div>
  );
}

/** Отметка дня: два касания. Сохраняется, как только выбраны оба ответа. */
export function CheckInCard({ now }: { now: number }) {
  const day = startOfDay(now);
  const [saved] = useState(() => getState().checkins.find((c) => c.day === day));
  const [sleep, setSleep] = useState<number | null>(saved?.sleep ?? null);
  const [clarity, setClarity] = useState<number | null>(saved?.clarity ?? null);
  const save = (s: number | null, c: number | null) => {
    setSleep(s);
    setClarity(c);
    if (s && c) update({ checkins: saveCheckIn(getState().checkins, { day, sleep: s, clarity: c }) });
  };
  return (
    <Card className={css.card}>
      <h2>Как вы сегодня?</h2>
      <Scale title="Сон" words={SLEEP_WORDS} value={sleep} onChange={(n) => save(n, clarity)} />
      <Scale title="Ясность головы" words={CLARITY_WORDS} value={clarity} onChange={(n) => save(sleep, n)} />
      {sleep && clarity && (
        <p className={css.note} role="status">
          Записано. Изменения за месяц — в разделе «Прогресс».
        </p>
      )}
    </Card>
  );
}
