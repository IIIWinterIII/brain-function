export type CourseLevel = 'A1' | 'A2' | 'B1';

/** Урок в исходном текстовом виде (формат описан в a1.ts). */
export interface LessonSource {
  id: string;
  title: string;
  goal: string;
  grammar: string;
  words: string;
  say: string;
  gaps: string;
  read: string;
}

export interface GrammarBlock {
  title: string;
  lines: ({ text: string } | { en: string; ru: string })[];
}
export interface Lesson {
  id: string;
  level: CourseLevel;
  title: string;
  goal: string;
  grammar: GrammarBlock[];
  words: { en: string; ru: string }[];
  say: { answers: string[]; ru: string }[];
  gaps: { text: string; options: string[]; why: string }[];
  read: { text: string; questions: { question: string; options: string[] }[] };
}

const lines = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean);
/** Делит по « = »: одиночный знак внутри текста не мешает. */
const split = (line: string) => line.split(' = ').map((x) => x.trim());

export function parseLesson(source: LessonSource, level: CourseLevel): Lesson {
  const grammar: GrammarBlock[] = [];
  for (const line of lines(source.grammar)) {
    if (line.startsWith('# ')) {
      grammar.push({ title: line.slice(2), lines: [] });
      continue;
    }
    const [en, ru] = split(line);
    grammar[grammar.length - 1].lines.push(ru ? { en, ru } : { text: line });
  }
  const read = lines(source.read);
  return {
    id: source.id,
    level,
    title: source.title,
    goal: source.goal,
    grammar,
    words: source.words.split(';').map((w) => {
      const [en, ru] = w.split('=');
      return { en: en.trim(), ru: ru.trim() };
    }),
    say: lines(source.say).map((l) => {
      const [en, ru] = split(l);
      return { answers: en.split('|').map((x) => x.trim()), ru };
    }),
    gaps: lines(source.gaps).map((l) => {
      const [text, options, why] = split(l);
      return { text, options: options.split('/'), why };
    }),
    read: {
      text: read.filter((l) => !l.startsWith('? ')).join('\n'),
      questions: read
        .filter((l) => l.startsWith('? '))
        .map((l) => {
          const [question, options] = split(l.slice(2));
          return { question, options: options.split('/') };
        }),
    },
  };
}
