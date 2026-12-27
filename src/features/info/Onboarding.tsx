import { useState } from 'react';
import { DURATIONS } from '@/core/state';
import { setSettings } from '@/store/actions';
import { update, useAppState } from '@/store/store';
import { Button, Segmented } from '@/components/ui';
import css from './info.module.scss';

const STEPS = [
  {
    title: 'Тренажёр для ума, без гонки',
    text: [
      'Счёт, память, внимание, логика, чтение и речь — короткими занятиями. И отдельный курс английского.',
      'Начнём с простого. Сложность растёт, только когда получается стабильно, и снижается, если стало трудно.',
    ],
  },
  {
    title: 'Ошибки здесь полезны',
    text: [
      'После ошибки вы увидите решение по шагам, сможете попробовать снова и посмотреть похожий пример. Позже задание вернётся на повторение.',
      'Сначала точность, скорость потом. Пропустить день — нормально.',
    ],
  },
  {
    title: 'Это не медицинский инструмент',
    text: [
      'Приложение помогает упражняться, но не ставит диагноз, не лечит и не обещает результата.',
      'Если память, внимание или ясность мышления заметно ухудшились, покажитесь врачу — терапевту или неврологу. У такого состояния бывают причины, которые можно найти и устранить.',
    ],
  },
  {
    title: 'Сколько минут вам удобно?',
    text: ['Это длительность рекомендованной тренировки. Её можно поменять в любой момент.', 'Результаты хранятся только на этом устройстве.'],
  },
];

export function Onboarding() {
  const { settings } = useAppState();
  const [index, setIndex] = useState(0);
  const step = STEPS[index];
  const last = index === STEPS.length - 1;
  return (
    <main className={css.welcome}>
      <img src="./favicon.svg" width={56} height={56} alt="Brain Function" />
      <div aria-live="polite">
        <h1>{step.title}</h1>
        {step.text.map((t) => (
          <p key={t}>{t}</p>
        ))}
        {last && (
          <Segmented
            label="Продолжительность, минут"
            options={DURATIONS.map((d) => ({ value: d, label: String(d) }))}
            value={settings.minutes as (typeof DURATIONS)[number]}
            onChange={(minutes) => setSettings({ minutes })}
          />
        )}
      </div>
      <div className={css.dots} style={{ flex: 'none', display: 'flex' }} role="img" aria-label={`Шаг ${index + 1} из ${STEPS.length}`}>
        {STEPS.map((s, i) => (
          <i key={s.title} className={i === index ? css.dotNow : undefined} />
        ))}
      </div>
      <footer>
        <Button wide onClick={() => (last ? update({ onboarded: true }) : setIndex(index + 1))}>
          {last ? 'Начать' : 'Дальше'}
        </Button>
        {index > 0 && (
          <Button wide variant="quiet" onClick={() => setIndex(index - 1)}>
            Назад
          </Button>
        )}
      </footer>
    </main>
  );
}
