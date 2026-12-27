import { useState } from 'react';
import { Copy } from 'lucide-react';
import { startOfDay } from '@/core/stats';
import { checkInSummary, checkInText, CLARITY_WORDS, SLEEP_WORDS, type CheckIn } from '@/core/wellbeing';
import { BarChart } from '@/components/BarChart';
import { Button, Card, Segmented } from '@/components/ui';
import css from './wellbeing.module.scss';

const DAYS = 30;
const KINDS = [
  { value: 'clarity', label: 'Ясность' },
  { value: 'sleep', label: 'Сон' },
] as const;
const one = (n: number) => n.toFixed(1).replace('.', ',');

export function WellbeingSection({ checkins, now }: { checkins: CheckIn[]; now: number }) {
  const [kind, setKind] = useState<'clarity' | 'sleep'>('clarity');
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null);
  const summary = checkInSummary(checkins, DAYS, now);
  if (!summary.count) return null;
  const words = kind === 'sleep' ? SLEEP_WORDS : CLARITY_WORDS;
  const data = Array.from({ length: DAYS }, (_, i) => {
    const day = startOfDay(now, i - DAYS + 1);
    const value = checkins.find((c) => c.day === day)?.[kind] ?? 0;
    return { day, value, text: value ? words[value - 1] : 'нет отметки' };
  });
  const text = checkInText(checkins, DAYS, now);
  return (
    <section>
      <h2>Самочувствие за месяц</h2>
      <Card className={css.card}>
        <Segmented label="Показатель самочувствия" options={KINDS} value={kind} onChange={setKind} />
        <div>
          <BarChart data={data} top={5} scale={String} />
        </div>
        {summary.bySleep && (
          <p>
            После хорошего сна ясность в среднем {one(summary.bySleep.good)} из 5, после плохого — {one(summary.bySleep.bad)}.
          </p>
        )}
        <Button
          variant="secondary"
          icon={Copy}
          onClick={() =>
            void navigator.clipboard.writeText(text).then(
              () => setCopied('yes'),
              () => setCopied('no'),
            )
          }
        >
          Скопировать записи для врача
        </Button>
        {copied && (
          <p className={css.note} role="status">
            {copied === 'yes' ? 'Скопировано. Можно вставить в заметки или сообщение.' : 'Скопировать не удалось. Текст ниже можно выделить вручную.'}
          </p>
        )}
        <details>
          <summary>Показать записи</summary>
          <pre className={css.log}>{text}</pre>
        </details>
        <p className={css.note}>Это ваши собственные отметки, а не измерение и не диагноз.</p>
      </Card>
    </section>
  );
}
