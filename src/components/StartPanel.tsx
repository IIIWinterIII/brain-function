import { useState } from 'react';
import { Play } from 'lucide-react';
import { Button, Segmented } from './ui';

const OPTIONS = [
  { value: 5, label: '5 мин' },
  { value: 10, label: '10 мин' },
  { value: 15, label: '15 мин' },
  { value: 0, label: 'Свободно' },
] as const;

/** Выбор длительности и запуск. «Свободно» — пока не надоест. */
export function StartPanel({ label, onStart }: { label: string; onStart: (minutes: number | null) => void }) {
  const [minutes, setMinutes] = useState<number>(5);
  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <Segmented label="Продолжительность" options={OPTIONS} value={minutes} onChange={setMinutes} />
      <Button wide icon={Play} onClick={() => onStart(minutes || null)}>
        {label}
      </Button>
    </div>
  );
}
