import { useState } from 'react';
import { COURSE_WORDS } from '@/core/english/course';
import { isMastered } from '@/core/srs';
import { useAppState } from '@/store/store';
import { SpeakButton } from '@/components/SpeakButton';
import { Button, Card, PageHeader, PageStack, Segmented } from '@/components/ui';
import css from './english.module.scss';

const FILTERS = [
  { value: 'learning', label: 'Изучаю' },
  { value: 'known', label: 'Выучены' },
  { value: 'all', label: 'Все' },
] as const;
type Filter = (typeof FILTERS)[number]['value'];
const PAGE = 60;

export function WordsPage() {
  const { words } = useAppState().english;
  const [filter, setFilter] = useState<Filter>(Object.keys(words).length ? 'learning' : 'all');
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(PAGE);
  const text = query.trim().toLowerCase();
  const list = COURSE_WORDS.filter(
    (w) =>
      (filter === 'all' || (words[w.en] && isMastered(words[w.en]) === (filter === 'known'))) &&
      (!text || w.en.toLowerCase().includes(text) || w.ru.toLowerCase().includes(text)),
  );
  return (
    <>
      <PageHeader title="Мои слова" back="/english" lead="Слово считается выученным после верных ответов в разные дни." />
      <PageStack>
        <Segmented
          label="Какие слова показать"
          options={FILTERS}
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setShown(PAGE);
          }}
        />
        <input
          className={css.search}
          type="search"
          aria-label="Найти слово"
          placeholder="Найти слово"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Card>
          {list.length ? (
            <ul className={css.dictionary}>
              {list.slice(0, shown).map((w) => (
                <li key={w.en} className={css.phrase}>
                  <p>
                    <strong lang="en">{w.en}</strong>
                    <span>{w.ru}</span>
                  </p>
                  <SpeakButton text={w.en} />
                </li>
              ))}
            </ul>
          ) : (
            <p>{text ? 'Такого слова в курсе нет.' : 'Пока пусто. Слова появятся здесь после уроков.'}</p>
          )}
        </Card>
        {shown < list.length && (
          <Button variant="quiet" wide onClick={() => setShown(shown + PAGE)}>
            Показать ещё
          </Button>
        )}
      </PageStack>
    </>
  );
}
