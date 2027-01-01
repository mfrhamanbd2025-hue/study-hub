import { Suspense, lazy, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/layout/AppShell';
import { OfflineIndicator } from './components/ui/OfflineIndicator';
import { PathshalaLogo } from './components/ui/PathshalaLogo';
import { DashboardSkeleton, ListSkeleton, NotesSkeleton } from './components/ui/Skeleton';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StudyDataProvider } from './context/StudyDataContext';
import { ToastProvider } from './context/ToastContext';
import type { PageRoute } from './types/models';

const LandingPage = lazy(() =>
  import('./pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const TasksPage = lazy(() =>
  import('./pages/TasksPage').then((m) => ({ default: m.TasksPage }))
);
const RoutinePage = lazy(() =>
  import('./pages/RoutinePage').then((m) => ({ default: m.RoutinePage }))
);
const CalendarPage = lazy(() =>
  import('./pages/CalendarPage').then((m) => ({ default: m.CalendarPage }))
);
const FocusPage = lazy(() =>
  import('./pages/FocusPage').then((m) => ({ default: m.FocusPage }))
);
const CgpaPage = lazy(() =>
  import('./pages/CgpaPage').then((m) => ({ default: m.CgpaPage }))
);
const NotesPage = lazy(() =>
  import('./pages/NotesPage').then((m) => ({ default: m.NotesPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);

function BootSplash({ label }: { label: string }) {
  return (
    <div className="study-canvas flex min-h-dvh items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="glass-panel flex flex-col items-center gap-3 rounded-3xl px-8 py-7"
      >
        <PathshalaLogo className="h-12 w-12 rounded-2xl shadow-md shadow-indigo-900/20" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          {label}
        </p>
      </motion.div>
    </div>
  );
}

function PathshalaRouter() {
  const { user, authReady, t } = useAuth();
  const [activePage, setActivePage] = useState<PageRoute>('dashboard');

  if (!authReady) {
    return <BootSplash label={t.common.loading} />;
  }

  if (!user) {
    return (
      <Suspense fallback={<BootSplash label={t.common.loading} />}>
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
      </Suspense>
    );
  }

  const renderFallback = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardSkeleton />;
      case 'notes':
        return <NotesSkeleton />;
      default:
        return <ListSkeleton rows={5} />;
    }
  };

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage onNavigate={setActivePage} />;
      case 'tasks':
        return <TasksPage />;
      case 'routine':
        return <RoutinePage />;
      case 'calendar':
        return <CalendarPage />;
      case 'focus':
        return <FocusPage />;
      case 'cgpa':
        return <CgpaPage />;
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
          <Suspense fallback={renderFallback()}>{renderPage()}</Suspense>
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
              <PathshalaRouter />
              <OfflineIndicator />
            </StudyDataProvider>
          </AuthProvider>
        </ToastProvider>
      </ErrorBoundary>
    </MotionConfig>
  );
}
