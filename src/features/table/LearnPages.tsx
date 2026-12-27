import { useState } from 'react';
import { Play } from 'lucide-react';
import { useNavigate, useParams } from 'react-router';
import { range, shuffle } from '@/core/rng';
import { factsOf, parseFact, TABLE_TIPS } from '@/core/srs';
import { mulSteps } from '@/core/generators/mental';
import { begin } from '@/store/actions';
import { Button, Card, PageHeader, PageStack, Segmented, Steps } from '@/components/ui';
import { cx } from '@/components/format';
import css from './table.module.scss';

const parseNumbers = (text: string | undefined): number[] =>
  (text ?? '').split('-').map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 10);

/** Изучение одного числа: приём и строка таблицы. */
export function LearnPage() {
  const { n: param } = useParams();
  const navigate = useNavigate();
  const n = parseNumbers(param)[0] ?? 2;
  const go = (value: number) => void navigate(`/table/learn/${value}`, { replace: true });
  return (
    <>
      <PageHeader title={`Умножение на ${n}`} back="/table" />
      <PageStack>
        {[range(1, 5), range(6, 10)].map((group) => (
          <Segmented key={group[0]} label="Число" options={group.map((x) => ({ value: x, label: String(x) }))} value={n} onChange={go} />
        ))}
        <Card>
          <h2>Приём</h2>
          <p>{TABLE_TIPS[n]}</p>
        </Card>
        <Card>
          <ul className={css.rows}>
            {range(1, 10).map((x) => (
              <li key={x}>
                {n} × {x} = {n * x}
                {x > 1 && (
                  <span>
                    {n * (x - 1)} + {n}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Card>
        <div className={css.pair}>
          <Button variant="secondary" onClick={() => void navigate(`/table/cards/${n}`)}>
            Карточки
          </Button>
          <Button
            icon={Play}
            onClick={() =>
              void navigate(
                begin(`Таблица на ${n}`, [{ title: `Таблица на ${n}`, minutes: 5, source: { type: 'table', numbers: [n] } }]),
              )
            }
          >
            Тренировать
          </Button>
        </div>
      </PageStack>
    </>
  );
}

/** Карточки: вспомнить ответ, перевернуть, решить, помню или повторить. Без оценок. */
export function CardsPage() {
  const { numbers: param } = useParams();
  return <Cards key={param} numbers={parseNumbers(param)} />;
}

function Cards({ numbers }: { numbers: number[] }) {
  const navigate = useNavigate();
  const [total] = useState(() => factsOf(numbers).length);
  const [deck, setDeck] = useState(() => shuffle(Math.random, factsOf(numbers)));
  const [flipped, setFlipped] = useState(false);
  const title = numbers.length ? `Карточки: на ${numbers.join(', ')}` : 'Карточки: вся таблица';

  if (deck.length === 0) {
    return (
      <>
        <PageHeader title={title} back="/table" />
        <Card className={css.block}>
          <h2>Все карточки пройдены</h2>
          <p>Теперь можно проверить себя с вводом ответа.</p>
          <Button
            onClick={() =>
              void navigate(
                begin('Таблица умножения', [{ title: 'Таблица умножения', minutes: 5, source: { type: 'table', numbers } }]),
              )
            }
          >
            Начать тренировку
          </Button>
          <Button variant="secondary" onClick={() => setDeck(shuffle(Math.random, factsOf(numbers)))}>
            Пройти карточки ещё раз
          </Button>
        </Card>
      </>
    );
  }
  const [a, b] = parseFact(deck[0]);
  const move = (known: boolean) => {
    const [first, ...rest] = deck;
    // Незнакомая карточка возвращается через несколько других
    setDeck(known ? rest : [...rest.slice(0, 3), first, ...rest.slice(3)]);
    setFlipped(false);
  };
  return (
    <>
      <PageHeader title={title} back="/table" lead={`Пройдено ${total - deck.length} из ${total}`} />
      <PageStack>
        <button type="button" className={cx(css.flip, flipped && css.flipped)} onClick={() => setFlipped(!flipped)} aria-live="polite">
          {flipped ? `${a} × ${b} = ${a * b}` : `${a} × ${b}`}
          <span>{flipped ? 'Вспомнили верно?' : 'Вспомните ответ и нажмите'}</span>
        </button>
        {flipped ? (
          <>
            <div className={css.pair}>
              <Button variant="secondary" onClick={() => move(false)}>
                Повторить позже
              </Button>
              <Button onClick={() => move(true)}>Помню</Button>
            </div>
            <Card>
              <Steps items={mulSteps(a, b)} />
            </Card>
          </>
        ) : (
          <Button variant="secondary" wide onClick={() => setFlipped(true)}>
            Показать ответ
          </Button>
        )}
      </PageStack>
    </>
  );
}
