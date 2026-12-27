import { Volume2 } from 'lucide-react';
import { useAppState } from '@/store/store';
import { speak, useHasVoice } from '@/store/voice';
import { IconButton } from './ui';

/** Можно ли сейчас озвучивать: голос есть и не выключен в настройках. */
export function useVoice(): boolean {
  const has = useHasVoice();
  return useAppState().settings.voice && has;
}

export function SpeakButton({ text }: { text: string }) {
  if (!useVoice()) return null;
  return <IconButton label={`Прослушать: ${text}`} icon={Volume2} onClick={() => speak(text)} />;
}
