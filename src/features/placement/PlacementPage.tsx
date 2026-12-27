import { useNavigate } from 'react-router';
import { LADDERS } from '@/core/placement';
import { placementBlock } from '@/core/session';
import { begin } from '@/store/actions';
import { useAppState } from '@/store/store';
import { Button, Card, LevelPips, ListCard, PageHeader, PageStack, Row } from '@/components/ui';
import css from '../train/train.module.scss';

export function PlacementPage() {
  const { placement } = useAppState();
  const navigate = useNavigate();
  const done = placement.status === 'done';
  const start = () => void navigate(begin('Подбор уровня', [placementBlock()]));
  return (
    <>
      <PageHeader title="Подбор уровня" back="/" />
      <PageStack>
        <Card className={css.block}>
          {done ? (
            <>
              <h2>Начальные уровни подобраны</h2>
              <p>
                Они выставлены осторожно, чуть ниже ваших верных ответов. Дальше сложность подстроится сама, а то, что вы уже
                прошли, не изменилось.
              </p>
            </>
          ) : (
            <>
              <h2>Три–пять минут</h2>
              <p>
                Шесть коротких серий: счёт, память на числа и ряды. Задания становятся труднее до первой ошибки, потом
                начинается следующая серия. Это не оценка, а способ не начинать со слишком простого.
              </p>
            </>
          )}
          {done ? (
            <Button onClick={() => void navigate('/')}>На главную</Button>
          ) : (
            <Button onClick={start}>Начать подбор</Button>
          )}
        </Card>
        {done && (
          <>
            <ListCard>
              {LADDERS.map((l, i) => (
                <Row
                  key={l.title}
                  title={l.title}
                  text={placement.results[i] ? `Верных ступеней: ${placement.results[i]} из 5` : 'Начнём с самого простого'}
                  aside={<LevelPips passed={placement.results[i]} level={Math.max(1, placement.results[i])} />}
                />
              ))}
            </ListCard>
            <Button variant="quiet" onClick={start}>
              Пройти ещё раз
            </Button>
          </>
        )}
      </PageStack>
    </>
  );
}
