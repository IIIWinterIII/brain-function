import type { Task } from '@/core/types';
import { CellsTaskView, StreamTaskView, SwitchTaskView } from './AttentionTaskViews';
import { ChoiceTaskView } from './ChoiceTaskView';
import { PlacesTaskView, RecallTaskView, WordsTaskView } from './MemoryTaskViews';
import { NumberTaskView } from './NumberTaskView';
import { TextTaskView } from './TextTaskView';
import type { TaskProps } from './types';

/** Выбирает экран по виду задания. */
export function TaskView({ task, ...rest }: TaskProps<Task>) {
  switch (task.kind) {
    case 'number':
      return <NumberTaskView task={task} {...rest} />;
    case 'choice':
      return <ChoiceTaskView task={task} {...rest} />;
    case 'recall':
      return <RecallTaskView task={task} {...rest} />;
    case 'places':
      return <PlacesTaskView task={task} {...rest} />;
    case 'words':
      return <WordsTaskView task={task} {...rest} />;
    case 'cells':
      return <CellsTaskView task={task} {...rest} />;
    case 'stream':
      return <StreamTaskView task={task} {...rest} />;
    case 'switch':
      return <SwitchTaskView task={task} {...rest} />;
    case 'text':
      return <TextTaskView task={task} {...rest} />;
  }
}
