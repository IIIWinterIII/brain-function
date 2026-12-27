import type { DayPoint } from '@/core/stats';
import { BarChart } from './BarChart';
import { dateText, duration, percent } from './format';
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

/** Время, задания или точность по дням, с таблицей под графиком. */
export function DayChart({ data, metric, compact }: { data: DayPoint[]; metric: Metric; compact?: boolean }) {
  const { value, text, scale } = METRICS[metric];
  const top = metric === 'accuracy' ? 100 : niceMax(Math.max(...data.map(value)));
  return (
    <div className={css.chart}>
      <BarChart data={data.map((d) => ({ day: d.day, value: value(d), text: text(d) }))} top={top} scale={scale} />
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
