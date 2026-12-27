import { useState } from 'react';
import { Play } from 'lucide-react';
import { useNavigate } from 'react-router';
import { dailyPlan } from '@/core/plan';
import { DURATIONS } from '@/core/state';
import { dailySeries, overallProgress, totals } from '@/core/stats';
import { beginDaily, setSettings } from '@/store/actions';
import { useAppState } from '@/store/store';
import { DayChart } from '@/components/DayChart';
import { HistoryRow } from '@/components/HistoryRow';
import { Button, Card, ListCard, PageStack, ProgressBar, Segmented } from '@/components/ui';
import { fullDate, percent } from '@/components/format';
import css from './home.module.scss';

function greeting(hour: number): string {
  if (hour < 5) return 'Доброй ночи';
  if (hour < 12) return 'Доброе утро';
  if (hour < 18) return 'Добрый день';
  return 'Добрый вечер';
}

export function HomePage() {
  const state = useAppState();
  const navigate = useNavigate();
  const [now] = useState(() => Date.now());
  const plan = dailyPlan(state, now);
  const week = dailySeries(state.history, 7, now);
  const all = totals(state.history);
  const progress = overallProgress(state);
  const doneToday = week[6].n > 0;

  return (
    <>
      <header className={css.hello}>
        <h1>{greeting(new Date(now).getHours())}</h1>
        <p>{fullDate(now)}</p>
      </header>
      <PageStack>
        {state.active && (
          <Card className={css.resume}>
            <h2>Занятие не закончено</h2>
            <p>«{state.active.title}» ждёт на том же месте.</p>
            <Button wide onClick={() => void navigate('/session')}>
              Продолжить
            </Button>
          </Card>
        )}
        <section className={css.today} aria-labelledby="today">
          <div>
            <h2 id="today">{doneToday ? 'Можно ещё немного' : 'Тренировка на сегодня'}</h2>
            <span>{state.settings.minutes} мин</span>
          </div>
          {doneToday && <p>Сегодня вы уже занимались. Дальше — по желанию.</p>}
          <ul className={css.route}>
            {plan.map((b) => (
              <li key={b.title}>{b.title}</li>
            ))}
          </ul>
          <Segmented
            label="Продолжительность, минут"
            options={DURATIONS.map((d) => ({ value: d, label: String(d) }))}
            value={state.settings.minutes as (typeof DURATIONS)[number]}
            onChange={(minutes) => setSettings({ minutes })}
          />
          <Button
            wide
            icon={Play}
            variant={state.active ? 'secondary' : 'primary'}
            onClick={() => void navigate(beginDaily())}
          >
            {state.active ? 'Начать новую' : 'Начать тренировку'}
          </Button>
        </section>

        {all.sessions > 0 && (
          <>
            <Card>
              <dl className={css.numbers}>
                <div>
                  <dt>заданий выполнено</dt>
                  <dd>{all.tasks}</dd>
                </div>
                <div>
                  <dt>решено верно</dt>
                  <dd>{percent(all.accuracy)}</dd>
                </div>
              </dl>
              <div className={css.overall}>
                <ProgressBar share={progress.share} label="Общий прогресс" />
                <p>
                  Пройдено уровней: {progress.levels} из {progress.levelsTotal}. Таблица умножения: {progress.facts} из{' '}
                  {progress.factsTotal}
                </p>
              </div>
            </Card>
            <section>
              <h2>Занятия за неделю</h2>
              <Card>
                <DayChart data={week} metric="time" compact />
              </Card>
            </section>
            <section>
              <h2>Последние результаты</h2>
              <ListCard>
                {state.history
                  .slice(-3)
                  .reverse()
                  .map((r) => (
                    <HistoryRow key={r.id} record={r} />
                  ))}
              </ListCard>
            </section>
          </>
        )}
      </PageStack>
    </>
  );
}
