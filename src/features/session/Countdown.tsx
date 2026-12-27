import { useEffect, useEffectEvent, useRef } from 'react';
import css from './task.module.scss';

/**
 * Отсчёт времени, который останавливается на паузе и продолжается с того же места.
 * Чтобы начать заново, достаточно сменить key.
 */
export function Countdown({
  ms,
  running,
  onDone,
  hidden = false,
}: {
  ms: number;
  running: boolean;
  onDone: () => void;
  hidden?: boolean;
}) {
  const left = useRef(ms);
  const done = useEffectEvent(onDone);
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    const id = setTimeout(done, left.current);
    return () => {
      clearTimeout(id);
      left.current = Math.max(0, left.current - (performance.now() - start));
    };
  }, [running]);
  if (hidden) return null;
  return (
    <div className={css.countdown} aria-hidden>
      <i style={{ animationDuration: `${ms}ms`, animationPlayState: running ? 'running' : 'paused' }} />
    </div>
  );
}
