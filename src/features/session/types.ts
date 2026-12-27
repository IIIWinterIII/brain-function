import type { Mark } from '@/core/check';
import type { Task } from '@/core/types';

export interface TaskProps<T extends Task> {
  task: T;
  /** Не на паузе: таймеры внутри задания идут. */
  running: boolean;
  /** Ограничивать ли время показа (настройка «Таймер»). */
  timer: boolean;
  /** Ответ уже дан: показать разметку верного и неверного. */
  locked: boolean;
  /** Началось обдумывание ответа — отсюда считается время. */
  onReady: () => void;
  /** given — ответ пользователя словами, для разбора. */
  onAnswer: (mark: Mark, given?: string) => void;
}
