import { useState } from 'react';
import { BookOpen, Languages, Play } from 'lucide-react';
import { useNavigate } from 'react-router';
import { backupDue } from '@/core/backup';
import { dueWords } from '@/core/english/course';
import { dailyPlan } from '@/core/plan';
import { dueReadings, recallTasks } from '@/core/recall';
import { queueBlock } from '@/core/session';
import { DURATIONS } from '@/core/state';
import { dailySeries, overallProgress, totals } from '@/core/stats';
import { begin, beginDaily, setSettings } from '@/store/actions';
import { saveBackup, snoozeBackup } from '@/store/backup';
import { update, useAppState } from '@/store/store';
import { CheckInCard } from '@/features/wellbeing/CheckInCard';
import { DayChart } from '@/components/DayChart';
import { HistoryRow } from '@/components/HistoryRow';
import { Button, Card, ListCard, PageStack, ProgressBar, Row, Segmented } from '@/components/ui';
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
  const readings = dueReadings(state.readings, now).length;
  const words = dueWords(state.english, now).length;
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
        {!state.active && state.placement.status === 'new' && (
          <Card className={css.resume}>
            <h2>Подобрать начальный уровень?</h2>
            <p>Короткая проверка на три–пять минут, чтобы не начинать со слишком простого.</p>
            <div className={css.pair}>
              <Button variant="secondary" onClick={() => void navigate('/placement')}>
                Подобрать
              </Button>
              <Button variant="quiet" onClick={() => update({ placement: { status: 'dismissed', results: [] } })}>
                Не сейчас
              </Button>
            </div>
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

        {(readings > 0 || words > 0) && (
          <ListCard>
            {readings > 0 && (
              <Row
                icon={BookOpen}
                title="Вспомнить прочитанное"
                text="Несколько вопросов по недавнему тексту"
                onClick={() =>
                  void navigate(
                    begin('Вспомнить прочитанное', [
                      queueBlock('Вспомнить прочитанное', recallTasks(Math.random, state.readings, Date.now()), {
                        once: true,
                      }),
                    ]),
                  )
                }
              />
            )}
            {words > 0 && (
              <Row
                to="/english"
                icon={Languages}
                title="Повторить английские слова"
                text={`Пора вспомнить: ${words}`}
              />
            )}
          </ListCard>
        )}
        {state.settings.checkin && <CheckInCard now={now} />}
        {backupDue(state, now) && (
          <Card className={css.resume}>
            <h2>Сохранить копию прогресса?</h2>
            <p>Данные есть только в этом браузере. Файл поможет, если телефон сломается или сменится.</p>
            <div className={css.pair}>
              <Button variant="secondary" onClick={saveBackup}>
                Сохранить
              </Button>
              <Button variant="quiet" onClick={snoozeBackup}>
                Позже
              </Button>
            </div>
          </Card>
        )}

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
