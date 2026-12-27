import { useSyncExternalStore } from 'react';

/**
 * Английская озвучка средствами телефона. Берём только голоса, которые работают на самом устройстве:
 * сетевые отправляли бы текст на чужой сервер и молчали бы без интернета.
 */
const synth = typeof window === 'undefined' ? undefined : window.speechSynthesis;

function findVoice(): SpeechSynthesisVoice | null {
  const english = synth?.getVoices().filter((v) => v.lang.toLowerCase().startsWith('en') && v.localService) ?? [];
  return english.find((v) => /en[-_](gb|us)/i.test(v.lang)) ?? english[0] ?? null;
}

const subscribe = (listener: () => void) => {
  // Список голосов приходит не сразу
  synth?.addEventListener?.('voiceschanged', listener);
  return () => synth?.removeEventListener?.('voiceschanged', listener);
};
/** Есть ли на устройстве английский голос. */
export const useHasVoice = (): boolean => useSyncExternalStore(subscribe, () => findVoice() !== null);

export function speak(text: string, slow = false): void {
  const voice = findVoice();
  if (!synth || !voice) return;
  synth.cancel();
  const phrase = new SpeechSynthesisUtterance(text);
  phrase.voice = voice;
  phrase.lang = voice.lang;
  phrase.rate = slow ? 0.6 : 0.9;
  synth.speak(phrase);
}
