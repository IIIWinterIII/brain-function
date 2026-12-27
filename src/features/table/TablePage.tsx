import { useState } from 'react';
import { GraduationCap, Layers, Play, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router';
import { plural } from '@/core/math';
import { range } from '@/core/rng';
import { checkBlock, examBlock } from '@/core/session';
import { ALL_FACTS, factKey, factsToFix, isMastered, type FactState } from '@/core/srs';
import { accuracy, sumRecord } from '@/core/stats';
import { begin } from '@/store/actions';
import { useAppState } from '@/store/store';
import { Button, Card, ListCard, PageHeader, PageStack, ProgressBar } from '@/components/ui';
import { HistoryRow } from '@/components/HistoryRow';
import { percent } from '@/components/format';
import css from './table.module.scss';

const NUMBERS = range(1, 10);

function factStatus(fact: FactState | undefined): { css: string; text: string } {
  if (!fact) return { css: '', text: 'ещё не встречался' };
  if (fact.fixing > 0) return { css: css.fix, text: 'была ошибка, скоро повторим' };
  if (isMastered(fact)) return { css: css.mastered, text: 'освоен' };
  return { css: css.learning, text: 'в процессе' };
}

export function TablePage() {
  const { facts, history } = useAppState();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<number[]>([]);
  const [cell, setCell] = useState<[number, number] | null>(null);
  const [now] = useState(() => Date.now());

  const mastered = ALL_FACTS.filter((k) => isMastered(facts[k])).length;
  const toFix = factsToFix(facts).filter((k) => facts[k].fixing > 0 || facts[k].due <= now).length;
  const exams = history.filter((r) => r.exam?.kind === 'exam');
  const best = Math.max(0, ...exams.map((r) => accuracy(sumRecord(r)) ?? 0));
  const sorted = [...selected].sort((a, b) => a - b);
  const scope = sorted.length ? `на ${sorted.join(', ')}` : 'вся таблица';
  const cellFact = cell && facts[factKey(...cell)];

  return (
    <>
      <PageHeader title="Таблица умножения" back="/train" />
      <PageStack>
        <Card>
          <div className={css.block} style={{ marginBottom: '1rem' }}>
            <h2>
              Освоено {mastered} из {ALL_FACTS.length}
            </h2>
            <ProgressBar share={mastered / ALL_FACTS.length} label="Освоено примеров" />
          </div>
          <div className={css.grid}>
            <span aria-hidden>×</span>
            {NUMBERS.map((n) => (
              <span key={n} aria-hidden>
                {n}
              </span>
            ))}
            {NUMBERS.map((a) => [
              <span key={`r${a}`} aria-hidden>
                {a}
              </span>,
              ...NUMBERS.map((b) => {
                const status = factStatus(facts[factKey(a, b)]);
                return (
                  <button
                    key={`${a}-${b}`}
                    type="button"
                    className={status.css}
                    aria-pressed={cell?.[0] === a && cell[1] === b}
                    aria-label={`${a} на ${b} — ${a * b}, ${status.text}`}
                    onClick={() => setCell([a, b])}
                  >
                    {a * b}
                  </button>
                );
              }),
            ])}
          </div>
          <p className={css.info} aria-live="polite">
            {cell
              ? `${cell[0]} × ${cell[1]} = ${cell[0] * cell[1]}: ${factStatus(cellFact ?? undefined).text}${
                  cellFact ? ` (верно ${cellFact.right}, ошибок ${cellFact.wrong})` : ''
                }`
              : 'Нажмите на клетку, чтобы увидеть пример.'}
          </p>
          <ul className={css.legend}>
            <li>
              <i className={css.fresh} />
              новый
            </li>
            <li>
              <i className={css.learning} />в процессе
            </li>
            <li>
              <i className={css.mastered} />
              освоен
            </li>
            <li>
              <i className={css.fix} />
              повторить
            </li>
          </ul>
        </Card>

        <Card className={css.block}>
          <h2>Что тренируем: {scope}</h2>
          <p>Выберите одно или несколько чисел. Если не выбрать, примеры подберутся сами, от простых к трудным.</p>
          <div className={css.numbers}>
            {NUMBERS.map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={selected.includes(n)}
                aria-label={`Умножение на ${n}`}
                onClick={() => setSelected(selected.includes(n) ? selected.filter((x) => x !== n) : [...selected, n])}
              >
                {n}
              </button>
            ))}
          </div>
          <Button
            icon={Play}
            onClick={() =>
              void navigate(
                begin('Таблица умножения', [
                  { title: `Таблица: ${scope}`, minutes: 5, source: { type: 'table', numbers: sorted } },
                ]),
              )
            }
          >
            Тренировка, 5 минут
          </Button>
          <div className={css.pair}>
            <Button variant="secondary" onClick={() => void navigate(`/table/learn/${sorted[0] ?? 2}`)}>
              Изучать
            </Button>
            <Button variant="secondary" icon={Layers} onClick={() => void navigate(`/table/cards/${sorted.join('-') || 'all'}`)}>
              Карточки
            </Button>
          </div>
          <Button variant="secondary" onClick={() => void navigate(begin('Проверка знаний', [checkBlock(Math.random, sorted)]))}>
            Проверка знаний, до 15 вопросов
          </Button>
          {toFix > 0 && (
            <Button
              variant="danger"
              icon={RotateCcw}
              onClick={() =>
                void navigate(
                  begin('Ошибки в таблице', [{ title: 'Повторение ошибок', minutes: null, source: { type: 'table-mistakes' } }]),
                )
              }
            >
              Повторить {toFix} {plural(toFix, 'пример', 'примера', 'примеров')} с ошибками
            </Button>
          )}
        </Card>

        <Card className={css.block}>
          <h2>Экзамен по всей таблице</h2>
          <p>
            55 примеров — каждый по одному разу, без подсказок. Время не ограничено, разбор в конце.
            {exams.length > 0 && ` Лучший результат: ${percent(best)}.`}
          </p>
          <Button variant="secondary" icon={GraduationCap} onClick={() => void navigate(begin('Экзамен по таблице', [examBlock(Math.random)]))}>
            Начать экзамен
          </Button>
        </Card>
        {exams.length > 0 && (
          <section>
            <h2>Прошлые экзамены</h2>
            <ListCard>
              {exams
                .slice(-3)
                .reverse()
                .map((r) => (
                  <HistoryRow key={r.id} record={r} />
                ))}
            </ListCard>
          </section>
        )}
      </PageStack>
    </>
  );
}
