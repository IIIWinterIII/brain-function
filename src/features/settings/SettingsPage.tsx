import { useRef, useState } from 'react';
import { CircleHelp, Download, Info, Smartphone, Upload } from 'lucide-react';
import { plural } from '@/core/math';
import { DURATIONS, type AppState, type Theme } from '@/core/state';
import { exportState, importState } from '@/core/storage';
import { setSettings } from '@/store/actions';
import { useInstall } from '@/store/install';
import { playSound } from '@/store/sound';
import { getState, resetProgress, setState, useAppState } from '@/store/store';
import { downloadText } from '@/components/download';
import { Button, Card, Dialog, ListCard, PageHeader, PageStack, Row, Segmented } from '@/components/ui';
import { cx } from '@/components/format';
import css from './settings.module.scss';

const THEMES: readonly { value: Theme; label: string }[] = [
  { value: 'system', label: 'Как в системе' },
  { value: 'light', label: 'Светлая' },
  { value: 'dark', label: 'Тёмная' },
];

function Toggle({ title, text, checked, onChange }: { title: string; text: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className={css.toggle}>
      <span>
        <strong>{title}</strong>
        <small>{text}</small>
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

const sessionsText = (n: number) => `${n} ${plural(n, 'занятие', 'занятия', 'занятий')}`;

export function SettingsPage() {
  const { settings, history } = useAppState();
  const install = useInstall();
  const file = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [incoming, setIncoming] = useState<AppState | null>(null);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);

  const save = () => {
    const now = new Date();
    const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
    downloadText(`brain-function-${day}.json`, exportState(getState(), now.getTime()));
    setMessage({ text: 'Файл с прогрессом сохранён в загрузки.' });
  };
  const read = async (chosen: File | undefined) => {
    if (!chosen) return;
    try {
      setIncoming(importState(await chosen.text()));
      setMessage(null);
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : 'Не удалось прочитать файл.', error: true });
    }
  };

  return (
    <>
      <PageHeader title="Настройки" />
      <PageStack>
        <Card className={css.group}>
          <h2>Тренировка дня, минут</h2>
          <Segmented
            label="Продолжительность тренировки, минут"
            options={DURATIONS.map((d) => ({ value: d, label: String(d) }))}
            value={settings.minutes as (typeof DURATIONS)[number]}
            onChange={(minutes) => setSettings({ minutes })}
          />
        </Card>
        <Card className={css.group}>
          <h2>Тема</h2>
          <Segmented label="Тема" options={THEMES} value={settings.theme} onChange={(theme) => setSettings({ theme })} />
        </Card>
        <ListCard>
          <Toggle
            title="Звук"
            text="Тихий сигнал после ответа"
            checked={settings.sound}
            onChange={(sound) => {
              setSettings({ sound });
              if (sound) playSound('right');
            }}
          />
          <Toggle
            title="Таймер"
            text="Без него время не показывается, а в заданиях на память вы сами решаете, когда готовы"
            checked={settings.timer}
            onChange={(timer) => setSettings({ timer })}
          />
        </ListCard>
        <ListCard>
          <Row to="/help" icon={CircleHelp} title="Как пользоваться" text="Краткая инструкция" />
          <Row to="/about" icon={Info} title="О приложении" text="Чем оно не является и когда идти к врачу" />
        </ListCard>
        {install && (
          <Button variant="secondary" icon={Smartphone} onClick={install}>
            Установить на устройство
          </Button>
        )}
        <Card className={css.group}>
          <h2>Данные</h2>
          <p>
            Всё хранится только в этом браузере. Сохраняйте копию в файл, если меняете телефон или чистите данные сайтов.
          </p>
          <div className={css.buttons}>
            <Button variant="secondary" icon={Download} onClick={save}>
              Сохранить прогресс в файл
            </Button>
            <Button variant="secondary" icon={Upload} onClick={() => file.current?.click()}>
              Загрузить из файла
            </Button>
            <input
              ref={file}
              type="file"
              accept=".json,application/json"
              hidden
              onChange={(e) => {
                void read(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <Button variant="danger" onClick={() => setConfirmReset(true)}>
              Сбросить прогресс
            </Button>
          </div>
          {message && (
            <p className={cx(css.message, message.error && css.error)} role="status">
              {message.text}
            </p>
          )}
        </Card>
      </PageStack>
      {confirmReset && (
        <Dialog
          title="Сбросить прогресс?"
          onClose={() => setConfirmReset(false)}
          actions={
            <>
              <Button
                variant="danger"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                  setMessage({ text: 'Прогресс сброшен. Настройки остались прежними.' });
                }}
              >
                Сбросить
              </Button>
              <Button variant="secondary" onClick={() => setConfirmReset(false)}>
                Отмена
              </Button>
            </>
          }
        >
          <p>
            Удалятся история ({sessionsText(history.length)}), уровни, таблица умножения и список ошибок. Вернуть их можно
            только из сохранённого файла.
          </p>
        </Dialog>
      )}
      {incoming && (
        <Dialog
          title="Заменить текущий прогресс?"
          onClose={() => setIncoming(null)}
          actions={
            <>
              <Button
                onClick={() => {
                  setState(incoming);
                  setIncoming(null);
                  setMessage({ text: 'Прогресс загружен.' });
                }}
              >
                Заменить
              </Button>
              <Button variant="secondary" onClick={() => setIncoming(null)}>
                Отмена
              </Button>
            </>
          }
        >
          <p>
            В файле {sessionsText(incoming.history.length)}, на устройстве — {sessionsText(history.length)}. Данные на
            устройстве будут заменены данными из файла.
          </p>
        </Dialog>
      )}
    </>
  );
}
