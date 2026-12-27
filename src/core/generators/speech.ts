import { definitions, FLUENCY_LETTERS, links, QUESTIONS, summaries, TOPICS, wordRows } from '../content/speech';
import { pick, sample, type Rng } from '../rng';
import type { ChoiceTask, Exercise, Level, Task } from '../types';
import { byLevel, shuffleOptions } from './helpers';

type Info = Pick<Exercise, 'id' | 'title' | 'description' | 'howTo' | 'example'>;
type Draft<T> = T extends Task ? Omit<T, 'exerciseId' | 'level'> : never;

function speechExercise(
  info: Info,
  options: { window: number; repeatMistakes: boolean },
  make: (rng: Rng, level: Level) => Draft<Task>,
): Exercise {
  return {
    ...info,
    ...options,
    category: 'speech',
    generate: (rng, level) => ({ ...make(rng, level), exerciseId: info.id, level }) as Task,
  };
}

const choice = (rng: Rng, prompt: string, answers: string[], steps: string[]): Draft<ChoiceTask> => ({
  kind: 'choice',
  prompt,
  ...shuffleOptions(rng, answers.map((label) => ({ label }))),
  steps,
});

const AUTO = { window: 6, repeatMistakes: true };
const SELF = { window: 4, repeatMistakes: false };

export const speechExercises: Exercise[] = [
  speechExercise(
    {
      id: 'sp-word',
      title: 'Вспомнить слово',
      description: 'По описанию назвать предмет или понятие',
      howTo: [
        'Если слово вертится на языке, представьте предмет: как он выглядит, где лежит.',
        'Переберите близкие слова — нужное часто приходит следом.',
      ],
      example: { question: 'Прибор, который показывает время', solution: ['Это что-то с циферблатом и стрелками.', 'Ответ: часы.'] },
    },
    AUTO,
    (rng, level) => {
      const all = definitions(level);
      const { word, text } = pick(rng, all);
      const steps = [`${text} — это ${word}.`, `Попробуйте вслух составить с этим словом два предложения: «${word}».`];
      if (level <= 2) {
        const wrong = sample(rng, all.filter((d) => d.word !== word), 3).map((d) => d.word);
        return choice(rng, `${text}. Что это?`, [word, ...wrong], steps);
      }
      return {
        kind: 'write',
        lang: 'ru',
        prompt: `${text}. Какое это слово?`,
        answer: word,
        hint: `Первая буква — ${word[0].toUpperCase()}, всего букв: ${word.length}`,
        steps,
      };
    },
  ),
  speechExercise(
    {
      id: 'sp-near',
      title: 'Близкие по смыслу',
      description: 'Подобрать слово с похожим значением',
      howTo: ['Подставьте оба слова в одно предложение: смысл почти не должен измениться.'],
      example: { question: 'Близкое к слову «смелый»', solution: ['Смелый человек — храбрый человек.', 'Ответ: храбрый.'] },
    },
    AUTO,
    (rng, level) => {
      const rows = wordRows(level);
      const row = pick(rng, rows);
      const wrong = sample(rng, rows.filter((r) => r !== row), 2).map((r) => r.near);
      return choice(rng, `Какое слово ближе всего по смыслу к слову «${row.word}»?`, [row.near, row.opposite, ...wrong], [
        `«${row.word}» и «${row.near}» близки по значению.`,
        `«${row.opposite}» — наоборот, противоположное.`,
      ]);
    },
  ),
  speechExercise(
    {
      id: 'sp-opposite',
      title: 'Противоположные',
      description: 'Подобрать слово с обратным значением',
      howTo: ['Продолжите фразу «не …, а …»: не высокий, а низкий.'],
      example: { question: 'Противоположное к слову «щедрый»', solution: ['Не щедрый, а скупой.', 'Ответ: скупой.'] },
    },
    AUTO,
    (rng, level) => {
      const rows = wordRows(level);
      const row = pick(rng, rows);
      const wrong = sample(rng, rows.filter((r) => r !== row), 2).map((r) => r.opposite);
      return choice(rng, `Какое слово противоположно слову «${row.word}»?`, [row.opposite, row.near, ...wrong], [
        `Противоположное к «${row.word}» — «${row.opposite}».`,
        `«${row.near}» значит почти то же самое, что «${row.word}».`,
      ]);
    },
  ),
  speechExercise(
    {
      id: 'sp-fluency',
      title: 'Поток слов',
      description: 'Назвать как можно больше слов на тему или букву',
      howTo: [
        'Идите группами: домашние животные, потом лесные, потом морские.',
        'Не оценивайте слова, просто записывайте первое, что пришло.',
      ],
      example: { question: 'Тема «транспорт»', solution: ['На колёсах: автобус, трамвай, велосипед.', 'По воде: лодка, паром.', 'По воздуху: самолёт, вертолёт.'] },
    },
    SELF,
    (rng, level) => {
      const letter = level >= 3 && rng() < 0.5 ? pick(rng, FLUENCY_LETTERS) : undefined;
      const target = byLevel(level, [5, 7, 9, 11, 14]);
      return {
        kind: 'fluency',
        prompt: letter ? `Любые слова на букву ${letter}` : `Тема: ${pick(rng, TOPICS)}`,
        ...(letter ? { letter } : {}),
        target,
        limitMs: 60_000 + (level >= 4 ? 30_000 : 0),
        steps: ['Когда слова заканчиваются, смените группу: другое место, другой размер, другое назначение.'],
      };
    },
  ),
  speechExercise(
    {
      id: 'sp-link',
      title: 'Связать мысли',
      description: 'Выбрать слово, которое верно соединяет части фразы',
      howTo: ['Спросите себя: вторая часть — это причина, следствие, цель или противоположность?'],
      example: { question: 'Я взял зонт, … шёл дождь', solution: ['Дождь — причина.', 'Причину вводит «потому что».'] },
    },
    AUTO,
    (rng, level) => {
      const row = pick(rng, links(level));
      return choice(rng, row.text, row.options, [row.why, `Целиком: ${row.text.replace('___', row.options[0])}`]);
    },
  ),
  speechExercise(
    {
      id: 'sp-explain',
      title: 'Объяснить слово',
      description: 'Объяснить так, чтобы вас поняли, не называя само слово',
      howTo: ['Идите по порядку: что это, для чего нужно, где встречается, чем отличается от похожего.'],
      example: { question: 'Объясните слово «зонт»', solution: ['Что это: предмет с ручкой и тканью.', 'Для чего: укрывает от дождя.', 'Отличие: его раскрывают и складывают.'] },
    },
    SELF,
    (rng, level) => {
      const { word, text } = pick(rng, definitions(level));
      return {
        kind: 'open',
        prompt: `Объясните слово «${word}», не называя его`,
        forbidden: word,
        criteria: ['Понятно, что это такое', 'Сказано, для чего это или когда встречается', 'Есть отличие от похожего или пример'],
        sample: `${text}.`,
        steps: ['Начните с общего слова: предмет, место, чувство, действие. Потом добавьте одну особенность.'],
      };
    },
  ),
  speechExercise(
    {
      id: 'sp-summary',
      title: 'Главная мысль одной фразой',
      description: 'Сжать абзац до одного предложения',
      howTo: ['Уберите имена и подробности. Спросите: что изменилось и почему?'],
      example: {
        question: 'Маша поливала цветок каждый день, и он желтел. Стала реже — ожил.',
        solution: ['Что изменилось: цветок ожил.', 'Почему: полив стал реже.', 'Фраза: цветку вредил частый полив.'],
      },
    },
    SELF,
    (rng, level) => {
      const { body, idea } = pick(rng, summaries(level));
      return {
        kind: 'open',
        prompt: 'Передайте главную мысль одним предложением',
        body,
        criteria: ['Это одно предложение', 'В нём есть главное, а не подробность', 'Смысл совпадает с образцом'],
        sample: idea,
        steps: ['Найдите, что изменилось к концу, и назовите причину. Остальное обычно подробности.'],
      };
    },
  ),
  speechExercise(
    {
      id: 'sp-answer',
      title: 'Мысль, причина, пример',
      description: 'Ответить на вопрос связно, по простой схеме',
      howTo: [
        'Мысль: «Я думаю, что…». Причина: «потому что…». Пример: «Например,…».',
        'Говорите вслух. Правильного ответа нет, важна связность.',
      ],
      example: {
        question: 'Чай или кофе?',
        solution: ['Мысль: я выбираю чай.', 'Причина: после него я спокойнее.', 'Пример: вчера выпил кофе вечером и долго не мог уснуть.'],
      },
    },
    SELF,
    (rng, level) => ({
      kind: 'open',
      prompt: pick(rng, QUESTIONS[level]),
      criteria: [
        'Мысль сказана сразу и ясно',
        'Есть причина: «потому что…»',
        'Есть пример',
        ...(level >= 3 ? ['Есть возражение и ответ на него'] : []),
        ...(level >= 5 ? ['В конце есть вывод'] : []),
      ],
      sample: `Я думаю, что… Потому что… Например,…${level >= 3 ? ' Можно возразить, что… Но…' : ''}${level >= 5 ? ' Итак,…' : ''}`,
      steps: ['Скажите сначала одну короткую мысль, даже если она кажется простой. Остальное к ней прикладывается.'],
    }),
  ),
];
