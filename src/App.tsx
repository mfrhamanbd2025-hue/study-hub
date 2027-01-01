import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/layout/AppShell';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StudyDataProvider } from './context/StudyDataContext';
import { ToastProvider } from './context/ToastContext';
import { AdminPage } from './pages/AdminPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { NotesPage } from './pages/NotesPage';
import { ProfilePage } from './pages/ProfilePage';
import { RoutinePage } from './pages/RoutinePage';
import { TasksPage } from './pages/TasksPage';
import type { PageRoute } from './types/models';

function StudyHubRouter() {
  const { user, authReady, t } = useAuth();
  const [activePage, setActivePage] = useState<PageRoute>('dashboard');

  if (!authReady) {
    return (
      <div className="study-canvas flex min-h-dvh items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
          className="glass-panel flex flex-col items-center gap-3 rounded-3xl px-8 py-7"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-md shadow-indigo-600/20">
            <BookOpen className="h-5 w-5" />
          </span>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {t.common.loading}
          </p>
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          <LandingPage />
        </motion.div>
      </AnimatePresence>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage onNavigate={setActivePage} />;
      case 'tasks':
        return <TasksPage />;
      case 'routine':
        return <RoutinePage />;
      case 'notes':
        return <NotesPage />;
      case 'profile':
        return <ProfilePage />;
      case 'admin':
        return <AdminPage />;
      default:
        return <DashboardPage onNavigate={setActivePage} />;
    }
  };

  return (
    <AppShell activePage={activePage} onNavigate={setActivePage}>
      <AnimatePresence mode="wait">
        <motion.div
          key={activePage}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          {renderPage()}
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <ToastProvider>
          <AuthProvider>
            <StudyDataProvider>
              <StudyHubRouter />
            </StudyDataProvider>
          </AuthProvider>
        </ToastProvider>
      </ErrorBoundary>
    </MotionConfig>
  );
}
