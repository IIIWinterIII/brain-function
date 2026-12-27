import { Component, type ReactNode } from 'react';
import { exportState } from '@/core/storage';
import { getState, update } from '@/store/store';
import { downloadText } from './download';
import { Button, Card } from './ui';

/** Если экран сломался, прогресс можно сохранить в файл и продолжить с главной. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main style={{ maxWidth: '30rem', margin: '10vh auto', padding: '1rem' }}>
        <Card>
          <h1>Экран не открылся</h1>
          <p style={{ margin: '0.75rem 0 1.25rem' }}>
            Прогресс на месте. Незаконченное задание будет закрыто, остальное сохранится.
          </p>
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            <Button
              onClick={() => {
                update({ active: null });
                window.location.hash = '#/';
                window.location.reload();
              }}
            >
              Вернуться на главную
            </Button>
            <Button
              variant="secondary"
              onClick={() => downloadText('brain-function-progress.json', exportState(getState(), Date.now()))}
            >
              Сохранить прогресс в файл
            </Button>
          </div>
        </Card>
      </main>
    );
  }
}
