import { useState } from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpRight, type LucideIcon } from 'lucide-react';
import { useNavigate } from 'react-router';
import { exerciseTitle, findExercise } from '@/core/catalog';
import {
  accuracy,
  averageMs,
  byCategory,
  dailySeries,
  hardest,
  totals,
  trend,
  TREND_MIN,
  type Trend,
  type TrendKind,
} from '@/core/stats';
import { useAppState } from '@/store/store';
import { DayChart, type Metric } from '@/components/DayChart';
import { HistoryRow } from '@/components/HistoryRow';
import { Button, Card, ListCard, PageHeader, PageStack, ProgressBar, Row, Segmented } from '@/components/ui';
import { duration, percent, seconds, tasksText } from '@/components/format';
import { WellbeingSection } from '@/features/wellbeing/WellbeingSection';
import { LevelsSection } from './LevelsSection';
import css from './progress.module.scss';

const METRICS = [
  { value: 'time', label: 'Время' },
  { value: 'tasks', label: 'Задания' },
  { value: 'accuracy', label: 'Точность' },
] as const;
const PERIODS = [
  { value: 7, label: 'Неделя' },
  { value: 30, label: 'Месяц' },
] as const;
const PAGE = 10;

const TREND_ICONS: Record<TrendKind, LucideIcon | null> = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  same: ArrowRight,
  unknown: null,
};

function trendText(t: Trend, days: number): string {
  const before = days === 7 ? 'прошлой неделей' : 'прошлым месяцем';
  if (t.kind === 'unknown') return `Для сравнения нужно от ${TREND_MIN} заданий в этом и прошлом периоде`;
  if (t.levelDelta >= 0.25) return 'Задания стали сложнее, результат растёт';
  if (t.levelDelta <= -0.25) return 'Уровень снизился: закрепляем основу';
  const range = `${percent(accuracy(t.before))} → ${percent(accuracy(t.now))}`;
  if (t.kind === 'same') return `Примерно как ${days === 7 ? 'на прошлой неделе' : 'в прошлом месяце'}: ${range}`;
  return `${t.kind === 'up' ? 'Лучше' : 'Ниже'} по сравнению с ${before}: ${range}`;
}

export function ProgressPage() {
  const state = useAppState();
  const { history, checkins } = state;
  const navigate = useNavigate();
  const [now] = useState(() => Date.now());
  const [metric, setMetric] = useState<Metric>('time');
  const [days, setDays] = useState<7 | 30>(7);
  const [shown, setShown] = useState(PAGE);
  const all = totals(history);

  if (!history.length) {
    return (
      <>
        <PageHeader title="Прогресс" />
        <Card className={css.empty}>
          <h2>Здесь появятся ваши результаты</h2>
          <p>После первого занятия вы увидите точность, время ответов и то, как они меняются.</p>
          <Button onClick={() => void navigate('/')}>К тренировке</Button>
        </Card>
        <PageStack>
          <WellbeingSection checkins={checkins} now={now} />
        </PageStack>
      </>
    );
  }
  const series = dailySeries(history, days, now);
  const recent = history.filter((r) => r.at >= series[0].day);
  const categories = byCategory(recent).filter((c) => c.sum.n > 0);
  const hard = hardest(history);

  return (
    <>
      <PageHeader title="Прогресс" />
      <PageStack>
        <LevelsSection state={state} />
        <WellbeingSection checkins={checkins} now={now} />
        <section>
          <h2>Всего</h2>
          <Card>
            <dl className={css.totals}>
              <div>
                <dt>занятий</dt>
                <dd>{all.sessions}</dd>
              </div>
              <div>
                <dt>общее время</dt>
                <dd>{duration(all.ms)}</dd>
              </div>
              <div>
                <dt>заданий</dt>
                <dd>{all.tasks}</dd>
              </div>
              <div>
                <dt>верных ответов</dt>
                <dd>{percent(all.accuracy)}</dd>
              </div>
              <div>
                <dt>ошибок</dt>
                <dd>{all.mistakes}</dd>
              </div>
              <div>
                <dt>среднее время ответа</dt>
                <dd>{seconds(all.averageMs)}</dd>
              </div>
            </dl>
          </Card>
        </section>
        <section>
          <h2>По дням</h2>
          <Card>
            <div className={css.controls}>
              <Segmented label="Период" options={PERIODS} value={days} onChange={setDays} />
              <Segmented label="Показатель" options={METRICS} value={metric} onChange={setMetric} />
            </div>
            <DayChart data={series} metric={metric} />
          </Card>
        </section>
        <section>
          <h2>По разделам за {days === 7 ? 'неделю' : 'месяц'}</h2>
          {categories.length ? (
            <ListCard>
              {categories.map((c) => {
                const t = trend(history, c.id, days, now);
                const Icon = TREND_ICONS[t.kind];
                return (
                  <div key={c.id} className={css.category}>
                    <div>
                      <span>{c.title}</span>
                      <span>{percent(accuracy(c.sum))}</span>
                    </div>
                    <ProgressBar share={accuracy(c.sum) ?? 0} label={`${c.title}: верных ответов`} />
                    <p>
                      {tasksText(c.sum.n)}, {seconds(averageMs(c.sum))} на ответ
                    </p>
                    <p>
                      {Icon && <Icon size={18} aria-hidden />}
                      {trendText(t, days)}
                    </p>
                  </div>
                );
              })}
            </ListCard>
          ) : (
            <Card>
              <p>За этот период занятий не было.</p>
            </Card>
          )}
        </section>
        {hard.length > 0 && (
          <section>
            <h2>Самые трудные упражнения</h2>
            <ListCard>
              {hard.map((h) => (
                <Row
                  key={h.id}
                  to={findExercise(h.id) ? `/exercise/${h.id}` : h.id === 'read-recall' ? '/train/reading' : `/${h.id}`}
                  title={exerciseTitle(h.id)}
                  text={`Ошибок: ${h.sum.n - h.sum.ok} из ${h.sum.n}`}
                  aside={<strong>{percent(h.accuracy)}</strong>}
                />
              ))}
            </ListCard>
          </section>
        )}
        <section>
          <h2>История</h2>
          <ListCard>
            {history
              .slice(-shown)
              .reverse()
              .map((r) => (
                <HistoryRow key={r.id} record={r} />
              ))}
          </ListCard>
          {shown < history.length && (
            <Button variant="quiet" wide onClick={() => setShown(shown + PAGE)}>
              Показать ещё
            </Button>
          )}
          <p className={css.note}>
            Это результаты ваших упражнений, а не оценка интеллекта или здоровья. Точность зависит от сложности заданий,
            и при переходе на новый уровень она обычно временно снижается.
          </p>
        </section>
      </PageStack>
    </>
  );
}
