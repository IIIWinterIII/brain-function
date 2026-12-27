import { pick, shuffle } from '../rng';
import { TEXTS, type ReadingText } from '../content/texts';
import type { Exercise, Level, TextTask } from '../types';

/** Текст уровня, который не показывали дольше всего. */
function chooseText(level: Level, recent: readonly string[], rng: () => number): ReadingText {
  const texts = TEXTS.filter((t) => t.level === level);
  const unseen = texts.filter((t) => !recent.includes(t.id));
  if (unseen.length) return pick(rng, unseen);
  return texts.reduce((oldest, t) => (recent.lastIndexOf(t.id) < recent.lastIndexOf(oldest.id) ? t : oldest));
}

export function textTask(text: ReadingText, rng: () => number): TextTask {
  return {
    kind: 'text',
    exerciseId: 'read-text',
    level: text.level,
    prompt: text.title,
    textId: text.id,
    paragraphs: [...text.paragraphs],
    questions: text.questions.map(([type, question, options, explanation]) => {
      const mixed = shuffle(rng, options);
      return { type, question, options: mixed, correct: mixed.indexOf(options[0]), explanation };
    }),
    keyPoints: [...text.keyPoints],
    steps: ['Вернитесь к тексту и найдите место, на котором основан ответ.'],
  };
}

export const readingExercises: Exercise[] = [
  {
    id: 'read-text',
    category: 'reading',
    title: 'Чтение с вопросами',
    description: 'Прочитать текст, понять его и ответить на вопросы',
    howTo: [
      'После каждого абзаца мысленно назовите его суть одной фразой.',
      'Отделяйте то, что сказано прямо, от того, что вы додумали.',
      'После вопросов попробуйте пересказать текст: это тренирует и память, и речь.',
    ],
    example: {
      question: '«Утром было ясно, и Олег не взял зонт. Днём начался ливень.» Почему он не взял зонт?',
      solution: ['Ищем причину: утром было ясно.', 'Ответ: погода не предвещала дождя.'],
    },
    window: 3,
    repeatMistakes: false,
    generate: (rng, level, ctx) => textTask(chooseText(level, ctx?.recentTexts ?? [], rng), rng),
  },
];
