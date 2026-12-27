import { Play } from 'lucide-react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { findLesson, lessonTasks } from '@/core/english/course';
import { queueBlock } from '@/core/session';
import { begin } from '@/store/actions';
import { useAppState } from '@/store/store';
import { SpeakButton, useVoice } from '@/components/SpeakButton';
import { Button, Card, PageHeader, PageStack } from '@/components/ui';
import { percent } from '@/components/format';
import css from './english.module.scss';

export function LessonPage() {
  const { id = '' } = useParams();
  const { english } = useAppState();
  const navigate = useNavigate();
  const audio = useVoice();
  const lesson = findLesson(id);
  if (!lesson) return <Navigate to="/english" replace />;
  const result = english.lessons[id];
  const practise = () =>
    void navigate(
      begin(lesson.title, [queueBlock(lesson.title, lessonTasks(Math.random, lesson, audio), { goal: { type: 'lesson', id } })]),
    );
  return (
    <>
      <PageHeader title={lesson.title} back="/english" lead={`${lesson.goal}.`} />
      <PageStack>
        {result && (
          <Card className={css.block}>
            <p>Лучший результат: {percent(result.best)}</p>
            <Button variant="secondary" icon={Play} onClick={practise}>
              Сразу к практике
            </Button>
          </Card>
        )}
        {lesson.grammar.map((block) => (
          <Card key={block.title} className={css.block}>
            <h2>{block.title}</h2>
            {block.lines.map((line, i) =>
              'text' in line ? (
                <p key={i}>{line.text}</p>
              ) : (
                <div key={i} className={css.phrase}>
                  <p>
                    <strong lang="en">{line.en}</strong>
                    <span>{line.ru}</span>
                  </p>
                  <SpeakButton text={line.en} />
                </div>
              ),
            )}
          </Card>
        ))}
        <section>
          <h2>Слова урока</h2>
          <Card>
            <ul className={css.dictionary}>
              {lesson.words.map((w) => (
                <li key={w.en} className={css.phrase}>
                  <p>
                    <strong lang="en">{w.en}</strong>
                    <span>{w.ru}</span>
                  </p>
                  <SpeakButton text={w.en} />
                </li>
              ))}
            </ul>
          </Card>
        </section>
        <Button wide icon={Play} onClick={practise}>
          Начать практику
        </Button>
        <p className={css.note}>Около десяти минут: слова, правило, фразы и короткий текст. Урок пройден с 70% верных ответов.</p>
      </PageStack>
    </>
  );
}
