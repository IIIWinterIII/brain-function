import { Navigate, useNavigate, useParams } from 'react-router';
import { exerciseTitle } from '@/core/catalog';
import { LESSON_PASS } from '@/core/english/course';
import { LEVEL_TEST_PASS } from '@/core/session';
import { dueMistakes } from '@/core/review';
import { factsToFix, parseFact } from '@/core/srs';
import { accuracy, averageMs, sumRecord } from '@/core/stats';
import { LEVEL_NAMES, type Level } from '@/core/types';
import { begin } from '@/store/actions';
import { useAppState } from '@/store/store';
import { Button, Card, ListCard, PageHeader, Row } from '@/components/ui';
import { dateTimeText, duration, percent, seconds } from '@/components/format';
import css from './session.module.scss';

export function ResultPage() {
  const { id } = useParams();
  const state = useAppState();
  const navigate = useNavigate();
  const record = state.history.find((r) => r.id === id);
  if (!record) return <Navigate to="/progress" replace />;

  const sum = sumRecord(record);
  const wrongFacts = record.exam?.wrong ?? [];
  const share = accuracy(sum) ?? 0;
  const english =
    record.exam?.kind === 'test'
      ? share >= LEVEL_TEST_PASS && record.completed
        ? 'Уровень освоен: все его уроки отмечены пройденными. К любому можно вернуться.'
        : 'Чтобы засчитать уровень целиком, нужно 80% верных ответов. Пройдите уроки по темам с ошибками.'
      : record.lesson
        ? share >= LESSON_PASS
          ? 'Урок пройден. Его слова будут возвращаться на повторение, всё реже и реже.'
          : 'Перечитайте правило и попробуйте ещё раз, лучше завтра. Слова урока уже ждут повторения.'
        : null;
  const isTable = 'table' in record.items;
  const mistakes = dueMistakes(state.mistakes, record.at + record.ms + 60_000).length;
  const tableMistakes = isTable ? factsToFix(state.facts).filter((k) => state.facts[k].fixing > 0).length : 0;

  return (
    <div className={css.result}>
      <PageHeader title={record.title} back="/progress" lead={dateTimeText(record.at)} />
      <Card>
        <dl className={css.figures}>
          <div>
            <dt>точность</dt>
            <dd>{percent(accuracy(sum))}</dd>
          </div>
          <div>
            <dt>решено верно</dt>
            <dd>
              {sum.ok} из {sum.n}
            </dd>
          </div>
          <div>
            <dt>время</dt>
            <dd>{duration(record.ms)}</dd>
          </div>
        </dl>
      </Card>
      {record.exam && (
        <Card>
          <h2>{wrongFacts.length ? 'Стоит повторить' : 'Ошибок нет'}</h2>
          {record.exam.kind === 'test' ? (
            <ul className={css.mistakes}>
              {wrongFacts.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          ) : wrongFacts.length > 0 ? (
            <ul className={css.facts}>
              {wrongFacts.map((k) => {
                const [a, b] = parseFact(k);
                return (
                  <li key={k}>
                    {a} × {b} = {a * b}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className={css.note}>Все примеры решены верно.</p>
          )}
        </Card>
      )}
      <ListCard>
        {Object.entries(record.items).map(([exerciseId, t]) => (
          <Row
            key={exerciseId}
            title={exerciseTitle(exerciseId)}
            text={`${exerciseId === 'table' || exerciseId === 'english' ? '' : `${LEVEL_NAMES[t.level as Level]}, `}${seconds(averageMs(t))} на ответ`}
            aside={
              <strong>
                {t.ok} из {t.n}
              </strong>
            }
          />
        ))}
      </ListCard>
      {(mistakes > 0 || tableMistakes > 0) && (
        <Button
          variant="secondary"
          wide
          onClick={() =>
            void navigate(
              begin('Повторение ошибок', [
                ...(mistakes ? [{ title: 'Ошибки в заданиях', minutes: null, source: { type: 'mistakes' as const } }] : []),
                ...(tableMistakes ? [{ title: 'Таблица умножения', minutes: null, source: { type: 'table-mistakes' as const } }] : []),
              ]),
            )
          }
        >
          Повторить ошибки ({mistakes + tableMistakes})
        </Button>
      )}
      {english && (
        <Card>
          <p>{english}</p>
        </Card>
      )}
      {record.items.english && (
        <Button variant="secondary" wide onClick={() => void navigate('/english')}>
          К курсу английского
        </Button>
      )}
      <Button wide onClick={() => void navigate('/')}>
        На главную
      </Button>
    </div>
  );
}
