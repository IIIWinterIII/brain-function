import { useState } from 'react';
import { cx, dateText, weekdayText } from './format';
import css from './DayChart.module.scss';

export interface BarPoint {
  day: number;
  value: number;
  text: string;
}

/** Столбики по дням. Подробности дня — в строке над графиком (наведение, касание или Tab). */
export function BarChart({ data, top, scale }: { data: BarPoint[]; top: number; scale: (n: number) => string }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const index = hovered !== null && hovered < data.length ? hovered : data.length - 1;
  const chosen = data[index];
  const labelStep = data.length > 10 ? 7 : 1;
  return (
    <>
      <p className={css.caption} aria-live="polite">
        <span>{index === data.length - 1 ? 'Сегодня' : dateText(chosen.day)}</span>
        <strong>{chosen.text}</strong>
      </p>
      <div className={css.plot}>
        <div className={css.bars}>
          {data.map((d, i) => (
            <button
              key={d.day}
              type="button"
              aria-label={`${dateText(d.day)}: ${d.text}`}
              className={cx(hovered === i && css.chosen)}
              onPointerEnter={() => setHovered(i)}
              onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(null)}
              onFocus={() => setHovered(i)}
              onClick={() => setHovered(i)}
            >
              <i style={{ height: d.value ? `max(3px, ${(d.value / top) * 100}%)` : 0 }} />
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
    </>
  );
}
