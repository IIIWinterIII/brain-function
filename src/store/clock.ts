/**
 * Часы занятия. Считают только время, когда задание на экране:
 * пауза и свёрнутое приложение в статистику не попадают.
 */
let startedAt: number | null = null;
let pending = 0;
let task = 0;

const running = () => (startedAt === null ? 0 : performance.now() - startedAt);

function settle() {
  const ms = running();
  pending += ms;
  task += ms;
  if (startedAt !== null) startedAt = performance.now();
}

export const clock = {
  run() {
    if (startedAt === null) startedAt = performance.now();
  },
  halt() {
    settle();
    startedAt = null;
  },
  /** Время с прошлого вызова flush. */
  pending: () => pending + running(),
  flush(): number {
    settle();
    const ms = pending;
    pending = 0;
    return Math.round(ms);
  },
  /** Начало обдумывания ответа. */
  startTask() {
    settle();
    task = 0;
  },
  taskMs: () => Math.round(task + running()),
};
