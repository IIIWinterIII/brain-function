/** Короткие тихие сигналы. Синтезируются на месте, файлы не нужны. */
let context: AudioContext | null = null;

function tone(frequency: number, start: number, length: number) {
  if (!context) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const at = context.currentTime + start;
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(0.09, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(at);
  oscillator.stop(at + length);
}

export function playSound(kind: 'right' | 'wrong'): void {
  try {
    context ??= new AudioContext();
    void context.resume();
    if (kind === 'right') {
      tone(587, 0, 0.16);
      tone(880, 0.09, 0.22);
    } else {
      tone(294, 0, 0.24);
    }
  } catch {
    /* звук недоступен — занятие продолжается без него */
  }
}
