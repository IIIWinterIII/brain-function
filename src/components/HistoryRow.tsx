import type { SessionRecord } from '@/core/state';
import { accuracy, sumRecord } from '@/core/stats';
import { dateTimeText, duration, percent, tasksText } from './format';
import { Row } from './ui';

export function HistoryRow({ record }: { record: SessionRecord }) {
  const sum = sumRecord(record);
  return (
    <Row
      to={`/result/${record.id}`}
      title={record.title}
      text={`${dateTimeText(record.at)}. ${tasksText(sum.n)}, ${duration(record.ms)}`}
      aside={<strong>{percent(accuracy(sum))}</strong>}
    />
  );
}
