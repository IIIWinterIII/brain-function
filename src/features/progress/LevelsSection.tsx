import { ArrowDown } from 'lucide-react';
import { CATEGORIES, exercisesOf, exerciseTitle } from '@/core/catalog';
import { isPassed, LESSONS } from '@/core/english/course';
import { growth } from '@/core/milestones';
import { overallProgress } from '@/core/stats';
import type { AppState } from '@/core/state';
import type { CategoryId } from '@/core/types';
import { Card, ListCard, ProgressBar } from '@/components/ui';
import { dateText } from '@/components/format';
import css from './progress.module.scss';

/** Главное о прогрессе: что уже пройдено и чем нынешние задания отличаются от первых. */
export function LevelsSection({ state }: { state: AppState }) {
  const measure = (id: CategoryId): [done: number, total: number, unit: string] => {
    if (id === 'table') return [overallProgress(state).facts, 55, 'Освоено примеров'];
    if (id === 'english') return [LESSONS.filter((l) => isPassed(state.english, l.id)).length, LESSONS.length, 'Пройдено уроков'];
    const list = exercisesOf(id);
    return [list.reduce((s, e) => s + (state.progress[e.id]?.passed ?? 0), 0), list.length * 5, 'Пройдено уровней'];
  };
  const rows = CATEGORIES.map((c) => ({ ...c, m: measure(c.id) })).filter((c) => c.m[0] > 0);
  const grown = growth(state.milestones);
  return (
    <>
      {rows.length > 0 && (
        <section>
          <h2>Что уже пройдено</h2>
          <ListCard>
            {rows.map(({ id, title, m: [done, total, unit] }) => (
              <div key={id} className={css.category}>
                <div>
                  <span>{title}</span>
                  <span>
                    {done} из {total}
                  </span>
                </div>
                <ProgressBar share={done / total} label={`${title}. ${unit}`} />
                <p>{unit}</p>
              </div>
            ))}
          </ListCard>
        </section>
      )}
      {grown.length > 0 && (
        <section>
          <h2>Было и стало</h2>
          <Card className={css.growth}>
            {grown.map((g) => (
              <div key={g.id}>
                <h3>{exerciseTitle(g.id)}</h3>
                <p>
                  <span>{dateText(g.first.at)}</span> {g.first.text}
                </p>
                <ArrowDown size={18} aria-hidden />
                <p>
                  <span>{dateText(g.best.at)}</span> <strong>{g.best.text}</strong>
                </p>
              </div>
            ))}
          </Card>
        </section>
      )}
    </>
  );
}
