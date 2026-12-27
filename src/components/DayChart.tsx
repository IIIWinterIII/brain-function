import { useState } from 'react';
import type { DayPoint } from '@/core/stats';
import { cx, dateText, duration, percent, weekdayText } from './format';
import css from './DayChart.module.scss';

export type Metric = 'time' | 'tasks' | 'accuracy';
const METRICS: Record<Metric, { value: (d: DayPoint) => number; text: (d: DayPoint) => string; scale: (n: number) => string }> = {
  time: { value: (d) => d.ms / 60_000, text: (d) => duration(d.ms), scale: (n) => `${n} мин` },
  tasks: { value: (d) => d.n, text: (d) => `${d.ok} из ${d.n} верно`, scale: String },
  accuracy: {
    value: (d) => (d.n ? (d.ok / d.n) * 100 : 0),
    text: (d) => (d.n ? percent(d.ok / d.n) : 'нет занятий'),
    scale: (n) => `${n}%`,
  },
};

const niceMax = (max: number): number => [5, 10, 15, 20, 30, 40, 60, 90, 120].find((n) => n >= max) ?? Math.ceil(max / 50) * 50;

/** Столбики по дням. Подробности дня — в строке над графиком (наведение, касание или Tab). */
export function DayChart({ data, metric, compact }: { data: DayPoint[]; metric: Metric; compact?: boolean }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const { value, text, scale } = METRICS[metric];
  const top = metric === 'accuracy' ? 100 : niceMax(Math.max(...data.map(value)));
  const index = hovered !== null && hovered < data.length ? hovered : data.length - 1;
  const chosen = data[index];
  const labelStep = data.length > 10 ? 7 : 1;
  return (
    <div className={css.chart}>
      <p className={css.caption} aria-live="polite">
        <span>{index === data.length - 1 ? 'Сегодня' : dateText(chosen.day)}</span>
        <strong>{text(chosen)}</strong>
      </p>
      <div className={css.plot}>
        <div className={css.bars}>
          {data.map((d, i) => (
            <button
              key={d.day}
              type="button"
              aria-label={`${dateText(d.day)}: ${text(d)}`}
              className={cx(hovered === i && css.chosen)}
              onPointerEnter={() => setHovered(i)}
              onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(null)}
              onFocus={() => setHovered(i)}
              onClick={() => setHovered(i)}
            >
              <i style={{ height: value(d) ? `max(3px, ${(value(d) / top) * 100}%)` : 0 }} />
            </button>
          ))}
        </div>
        <div className={css.scale} aria-hidden>
          <span>{scale(top)}</span>
          <span>0</span>
        </div>
        <div className={css.axis} aria-hidden>
          {data.map((d, i) => (
            <span key={d.day}>
              {labelStep === 1 ? weekdayText(d.day) : (data.length - 1 - i) % labelStep === 0 ? new Date(d.day).getDate() : ''}
            </span>
          ))}
        </div>
      </div>
      {!compact && (
        <details className={css.table}>
          <summary>Показать таблицей</summary>
          <table>
            <thead>
              <tr>
                <th>День</th>
                <th>Время</th>
                <th>Заданий</th>
                <th>Верно</th>
              </tr>
            </thead>
            <tbody>
              {data
                .filter((d) => d.n > 0)
                .reverse()
                .map((d) => (
                  <tr key={d.day}>
                    <td>{dateText(d.day)}</td>
                    <td>{duration(d.ms)}</td>
                    <td>{d.n}</td>
                    <td>{percent(d.ok / d.n)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </details>
      )}
    </div>
  );
}
