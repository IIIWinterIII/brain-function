import { Check, LockKeyhole } from 'lucide-react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { chooseLevel, unlockedLevel } from '@/core/adaptive';
import { findExercise } from '@/core/catalog';
import { progressOf } from '@/core/session';
import { accuracy, averageMs, byExercise } from '@/core/stats';
import { LEVEL_NAMES, LEVELS, type Level } from '@/core/types';
import { begin } from '@/store/actions';
import { update, useAppState } from '@/store/store';
import { StartPanel } from '@/components/StartPanel';
import { Card, PageHeader, PageStack, Steps } from '@/components/ui';
import { percent, seconds } from '@/components/format';
import css from './train.module.scss';

export function ExercisePage() {
  const { id = '' } = useParams();
  const state = useAppState();
  const navigate = useNavigate();
  const exercise = findExercise(id);
  if (!exercise) return <Navigate to="/train" replace />;

  const progress = progressOf(state, id);
  const unlocked = unlockedLevel(progress);
  const sum = byExercise(state.history).get(id);
  const setLevel = (level: Level | null) =>
    update({ progress: { ...state.progress, [id]: chooseLevel(progress, level) } });

  return (
    <>
      <PageHeader title={exercise.title} back={`/train/${exercise.category}`} lead={exercise.description} />
      <PageStack>
        <Card>
          <StartPanel
            label="Начать упражнение"
            onStart={(minutes) =>
              void navigate(
                begin(exercise.title, [
                  { title: exercise.title, minutes, source: { type: 'exercise', exerciseId: id } },
                ]),
              )
            }
          />
        </Card>
        {sum && (
          <Card>
            <dl className={css.stats}>
              <div>
                <dt>заданий</dt>
                <dd>{sum.n}</dd>
              </div>
              <div>
                <dt>верно</dt>
                <dd>{percent(accuracy(sum))}</dd>
              </div>
              <div>
                <dt>среднее время</dt>
                <dd>{seconds(averageMs(sum))}</dd>
              </div>
            </dl>
          </Card>
        )}
        <section>
          <h2>Как выполнять</h2>
          <Card>
            <ul className={css.tips}>
              {exercise.howTo.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
            <div className={css.example}>
              <h3>Пример: {exercise.example.question}</h3>
              <Steps items={exercise.example.solution} />
            </div>
          </Card>
        </section>
        <section>
          <h2>Сложность</h2>
          <Card className={css.levels}>
            <button type="button" aria-pressed={progress.auto} onClick={() => setLevel(null)}>
              Подбирать автоматически
              <span>{progress.auto ? `Сейчас: ${LEVEL_NAMES[progress.level].toLowerCase()}` : 'По вашим ответам'}</span>
            </button>
            {LEVELS.map((level) => {
              const open = level <= unlocked;
              return (
                <button
                  key={level}
                  type="button"
                  disabled={!open}
                  aria-pressed={!progress.auto && progress.level === level}
                  onClick={() => setLevel(level)}
                >
                  {LEVEL_NAMES[level]}
                  {!open ? (
                    <LockKeyhole size={18} role="img" aria-label="Откроется после предыдущих уровней" />
                  ) : (
                    level <= progress.passed && <Check size={18} role="img" aria-label="Пройден" />
                  )}
                </button>
              );
            })}
          </Card>
        </section>
      </PageStack>
    </>
  );
}
