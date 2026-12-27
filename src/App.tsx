import { useEffect } from 'react';
import { ChartNoAxesColumn, Dumbbell, House, Languages, Settings as SettingsIcon } from 'lucide-react';
import { HashRouter, Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router';
import { useAppState, useIsSaved } from '@/store/store';
import { protectStorage } from '@/store/persist';
import { EnglishPage } from '@/features/english/EnglishPage';
import { LessonPage } from '@/features/english/LessonPage';
import { VerbsPage } from '@/features/english/VerbsPage';
import { WordsPage } from '@/features/english/WordsPage';
import { HomePage } from '@/features/home/HomePage';
import { AboutPage, HelpPage } from '@/features/info/InfoPages';
import { Onboarding } from '@/features/info/Onboarding';
import { PlacementPage } from '@/features/placement/PlacementPage';
import { ProgressPage } from '@/features/progress/ProgressPage';
import { ResultPage } from '@/features/session/ResultPage';
import { SessionPage } from '@/features/session/SessionPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { CardsPage, LearnPage } from '@/features/table/LearnPages';
import { TablePage } from '@/features/table/TablePage';
import { CategoryPage } from '@/features/train/CategoryPage';
import { ExercisePage } from '@/features/train/ExercisePage';
import { TrainPage } from '@/features/train/TrainPage';
import css from './app.module.scss';

/** match — разделы, при которых пункт меню подсвечен. */
const NAV = [
  { to: '/', label: 'Главная', icon: House, match: /^\/$/ },
  { to: '/train', label: 'Тренировки', icon: Dumbbell, match: /^\/(train|exercise|table)/ },
  { to: '/english', label: 'Английский', icon: Languages, match: /^\/english/ },
  { to: '/progress', label: 'Прогресс', icon: ChartNoAxesColumn, match: /^\/(progress|result)/ },
  { to: '/settings', label: 'Настройки', icon: SettingsIcon, match: /^\/(settings|help|about)/ },
] as const;

function Shell() {
  const { pathname } = useLocation();
  const saved = useIsSaved();
  return (
    <>
      <main className={css.shell}>
        {!saved && (
          <p className={css.warning} role="alert">
            Браузер не даёт сохранять данные. Прогресс пропадёт после закрытия. Проверьте свободное место или выйдите из
            приватного режима.
          </p>
        )}
        <Outlet />
      </main>
      <nav className={css.nav} aria-label="Основные разделы">
        {NAV.map(({ to, label, icon: Icon, match }) => (
          <Link key={to} to={to} aria-current={match.test(pathname) ? 'page' : undefined}>
            <Icon size={23} aria-hidden />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Фигурные скобки важны: в новых Chrome scrollTo возвращает Promise, а эффект вернул бы его React
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  const { onboarded, settings, history } = useAppState();
  const hasProgress = history.length > 0;
  useEffect(() => {
    if (hasProgress) void protectStorage();
  }, [hasProgress]);
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'system') delete root.dataset.theme;
    else root.dataset.theme = settings.theme;
    // Строка состояния телефона — в цвет страницы
    const color = getComputedStyle(root).getPropertyValue('--bg').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
  }, [settings.theme]);

  if (!onboarded) return <Onboarding />;
  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/session" element={<SessionPage />} />
        <Route element={<Shell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/train" element={<TrainPage />} />
          <Route path="/train/:id" element={<CategoryPage />} />
          <Route path="/exercise/:id" element={<ExercisePage />} />
          <Route path="/table" element={<TablePage />} />
          <Route path="/table/learn/:n" element={<LearnPage />} />
          <Route path="/table/cards/:numbers" element={<CardsPage />} />
          <Route path="/english" element={<EnglishPage />} />
          <Route path="/english/lesson/:id" element={<LessonPage />} />
          <Route path="/english/words" element={<WordsPage />} />
          <Route path="/english/verbs" element={<VerbsPage />} />
          <Route path="/placement" element={<PlacementPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/result/:id" element={<ResultPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
