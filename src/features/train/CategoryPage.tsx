import { Navigate, useNavigate, useParams } from 'react-router';
import { exercisesOf, findCategory } from '@/core/catalog';
import { mixPool, progressOf } from '@/core/session';
import { LEVEL_NAMES } from '@/core/types';
import { begin } from '@/store/actions';
import { useAppState } from '@/store/store';
import { StartPanel } from '@/components/StartPanel';
import { Card, LevelPips, ListCard, PageHeader, PageStack, Row } from '@/components/ui';
import css from './train.module.scss';

export function CategoryPage() {
  const { id = '' } = useParams();
  const state = useAppState();
  const navigate = useNavigate();
  const category = findCategory(id);
  if (!category) return <Navigate to="/train" replace />;
  if (category.id === 'table') return <Navigate to="/table" replace />;
  if (category.id === 'english') return <Navigate to="/english" replace />;
  const exercises = exercisesOf(category.id);
  const single = exercises.length === 1;
  const pool = mixPool(state, category.id).length;

  return (
    <>
      <PageHeader title={category.title} back="/train" lead={category.description} />
      <PageStack>
        <Card className={css.block}>
          <h2>{single ? 'Начать чтение' : 'Общая тренировка'}</h2>
          {!single && (
            <p>
              {pool < exercises.length
                ? `Чередует первые ${pool} из ${exercises.length} упражнений. Остальные добавятся по мере успехов.`
                : 'Чередует все упражнения раздела.'}
            </p>
          )}
          <StartPanel
            label="Начать"
            onStart={(minutes) =>
              void navigate(
                begin(category.title, [
                  { title: category.title, minutes, source: { type: 'category', category: category.id } },
                ]),
              )
            }
          />
        </Card>
        <section>
          <h2>{single ? 'Уровень и советы' : 'Отдельные упражнения'}</h2>
          <ListCard>
            {exercises.map((e) => {
              const p = progressOf(state, e.id);
              return (
                <Row
                  key={e.id}
                  to={`/exercise/${e.id}`}
                  title={e.title}
                  text={`${LEVEL_NAMES[p.level]}. ${e.description}`}
                  aside={<LevelPips passed={p.passed} level={p.level} />}
                />
              );
            })}
          </ListCard>
        </section>
      </PageStack>
    </>
  );
}
