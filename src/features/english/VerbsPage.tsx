import { Play } from 'lucide-react';
import { useNavigate } from 'react-router';
import { verbTasks } from '@/core/english/course';
import { IRREGULAR } from '@/core/english/verbs';
import { queueBlock } from '@/core/session';
import { begin } from '@/store/actions';
import { Button, Card, PageHeader, PageStack } from '@/components/ui';
import css from './english.module.scss';

export function VerbsPage() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader title="Неправильные глаголы" back="/english" lead="От самых частых к более редким. Учите по пять и проговаривайте все три формы." />
      <PageStack>
        <Button
          wide
          icon={Play}
          onClick={() => void navigate(begin('Неправильные глаголы', [queueBlock('Неправильные глаголы', verbTasks(Math.random))]))}
        >
          Проверить себя: 15 вопросов
        </Button>
        <Card>
          <table className={css.verbs} lang="en">
            <thead lang="ru">
              <tr>
                <th>Глагол</th>
                <th>Прошедшее</th>
                <th>3-я форма</th>
              </tr>
            </thead>
            <tbody>
              {IRREGULAR.map(([verb, past, third, ru]) => (
                <tr key={verb}>
                  <td>
                    <strong>{verb}</strong>
                    <span lang="ru">{ru}</span>
                  </td>
                  <td>{past.replace('/', ', ')}</td>
                  <td>{third}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </PageStack>
    </>
  );
}
