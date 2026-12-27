import { useState } from 'react';
import { BookA, Check, ListTree, Play, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router';
import {
  COURSE_LEVELS, COURSE_WORDS, dueWords, isPassed, learnedWords, LESSONS, lessonsOf, levelTest, nextLesson, reviewTasks,
} from '@/core/english/course';
import { IRREGULAR } from '@/core/english/verbs';
import { plural } from '@/core/math';
import { queueBlock } from '@/core/session';
import { begin } from '@/store/actions';
import { useAppState } from '@/store/store';
import { useHasVoice } from '@/store/voice';
import { useVoice } from '@/components/SpeakButton';
import { Button, Card, ListCard, PageHeader, PageStack, ProgressBar, Row } from '@/components/ui';
import css from './english.module.scss';

export function EnglishPage() {
  const { english } = useAppState();
  const navigate = useNavigate();
  const audio = useVoice();
  const hasVoice = useHasVoice();
  const [now] = useState(() => Date.now());
  const next = nextLesson(english);
  const due = dueWords(english, now).length;
  const passed = LESSONS.filter((l) => isPassed(english, l.id)).length;

  return (
    <>
      <PageHeader title="Английский" lead="Курс с нуля до среднего уровня: грамматика, слова, фразы, чтение." />
      <PageStack>
        <Card className={css.block}>
          {next ? (
            <>
              <p className={css.note}>
                {passed ? 'Следующий урок' : 'Первый урок'}, {next.level}
              </p>
              <h2>{next.title}</h2>
              <p>{next.goal}</p>
              <Button wide icon={Play} onClick={() => void navigate(`/english/lesson/${next.id}`)}>
                Открыть урок
              </Button>
            </>
          ) : (
            <>
              <h2>Все уроки пройдены</h2>
              <p>Дальше помогут повторение слов, книги и фильмы на английском и живые разговоры.</p>
            </>
          )}
          <ProgressBar share={passed / LESSONS.length} label="Пройдено уроков" />
          <p className={css.note}>
            Уроков пройдено: {passed} из {LESSONS.length}
          </p>
        </Card>
        {due > 0 && (
          <Card className={css.block}>
            <h2>
              {due} {plural(due, 'слово пора', 'слова пора', 'слов пора')} повторить
            </h2>
            <Button
              variant="secondary"
              icon={RotateCcw}
              onClick={() =>
                void navigate(
                  begin('Повторение слов', [queueBlock('Повторение слов', reviewTasks(Math.random, english, Date.now(), audio))]),
                )
              }
            >
              Повторить{due > 20 ? ' двадцать' : ''}
            </Button>
          </Card>
        )}
        <ListCard>
          <Row to="/english/words" icon={BookA} title="Мои слова" text={`Выучено ${learnedWords(english)} из ${COURSE_WORDS.length}`} />
          <Row to="/english/verbs" icon={ListTree} title="Неправильные глаголы" text={`${IRREGULAR.length} самых частых, три формы`} />
        </ListCard>
        {COURSE_LEVELS.map((level) => (
          <section key={level.id}>
            <h2>{level.title}</h2>
            <p className={css.note}>{level.text}</p>
            <ListCard>
              {lessonsOf(level.id).map((l, i) => (
                <Row
                  key={l.id}
                  to={`/english/lesson/${l.id}`}
                  title={`${i + 1}. ${l.title}`}
                  text={l.goal}
                  aside={isPassed(english, l.id) && <Check className={css.done} size={20} role="img" aria-label="Пройден" />}
                />
              ))}
              <Row
                title={`Проверка уровня ${level.id}`}
                text="Уже знаете эти темы? От 80% верных — и уроки уровня засчитаны"
                onClick={() =>
                  void navigate(
                    begin(`Проверка ${level.id}`, [
                      queueBlock(`Проверка ${level.id}`, levelTest(Math.random, level.id), {
                        test: true,
                        goal: { type: 'level', id: level.id },
                      }),
                    ]),
                  )
                }
              />
            </ListCard>
          </section>
        ))}
        <section>
          <h2>Как заниматься</h2>
          <Card>
            <ul className={css.tips}>
              <li>Один урок за раз, лучше через день. Между уроками повторяйте слова, это несколько минут.</li>
              <li>Читайте примеры вслух. Так запоминается и фраза, и её порядок слов.</li>
              <li>
                {hasVoice
                  ? 'Нажимайте на динамик: в английском слово и его звучание учат вместе.'
                  : 'На этом устройстве нет английского голоса, поэтому озвучка и диктанты скрыты. На Android голос добавляется в настройках: «Синтез речи», английский язык.'}
              </li>
              <li>Курс даёт основу грамматики и около {Math.floor(COURSE_WORDS.length / 50) * 50} слов. Чтобы заговорить свободно, нужны ещё живые разговоры, фильмы и книги.</li>
            </ul>
          </Card>
        </section>
      </PageStack>
    </>
  );
}
