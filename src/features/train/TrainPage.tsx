import { BookOpen, Brain, Calculator, Crosshair, Grid3x3, PencilLine, Puzzle, RotateCcw, type LucideIcon } from 'lucide-react';
import { useNavigate } from 'react-router';
import { CATEGORIES, exercisesOf } from '@/core/catalog';
import { plural } from '@/core/math';
import { dueMistakes } from '@/core/review';
import { overallProgress } from '@/core/stats';
import type { CategoryId } from '@/core/types';
import { begin } from '@/store/actions';
import { useAppState } from '@/store/store';
import { Button, Card, ListCard, PageHeader, PageStack, Row } from '@/components/ui';
import css from './train.module.scss';
import { useState } from 'react';

const ICONS: Record<CategoryId, LucideIcon> = {
  mental: Calculator,
  table: Grid3x3,
  written: PencilLine,
  memory: Brain,
  attention: Crosshair,
  logic: Puzzle,
  reading: BookOpen,
};

export function TrainPage() {
  const state = useAppState();
  const navigate = useNavigate();
  const [now] = useState(() => Date.now());
  const facts = overallProgress(state).facts;
  const mistakes = dueMistakes(state.mistakes, now).length;
  const passedText = (id: CategoryId) => {
    if (id === 'table') return facts ? `Освоено ${facts} из 55` : null;
    const passed = exercisesOf(id).reduce((s, e) => s + (state.progress[e.id]?.passed ?? 0), 0);
    return passed ? `Пройдено ${passed} ${plural(passed, 'уровень', 'уровня', 'уровней')} из ${exercisesOf(id).length * 5}` : null;
  };
  return (
    <>
      <PageHeader title="Тренировки" />
      <PageStack>
        {mistakes > 0 && (
          <Card className={css.block}>
            <h2>
              {mistakes} {plural(mistakes, 'задание ждёт', 'задания ждут', 'заданий ждут')} повторения
            </h2>
            <p>Это примеры, в которых была ошибка. После двух верных ответов в разные дни они уйдут из списка.</p>
            <Button
              variant="secondary"
              icon={RotateCcw}
              onClick={() =>
                void navigate(begin('Повторение ошибок', [{ title: 'Повторение ошибок', minutes: null, source: { type: 'mistakes' } }]))
              }
            >
              Повторить
            </Button>
          </Card>
        )}
        <ListCard>
          {CATEGORIES.map((c) => (
            <Row
              key={c.id}
              to={c.id === 'table' ? '/table' : `/train/${c.id}`}
              icon={ICONS[c.id]}
              title={c.title}
              text={passedText(c.id) ?? c.description}
            />
          ))}
        </ListCard>
      </PageStack>
    </>
  );
}
