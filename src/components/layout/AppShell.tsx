import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  CalendarDays,
  CheckSquare,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Moon,
  MoreHorizontal,
  ShieldCheck,
  Sun,
  Timer,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { PageRoute } from '../../types/models';
import { ModalSheet } from '../ui/ModalSheet';
import { PathshalaLogo } from '../ui/PathshalaLogo';
import { PWAInstallButton } from '../ui/PWAInstallButton';

interface AppShellProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  children: ReactNode;
}

const MORE_ROUTES: PageRoute[] = ['calendar', 'focus', 'cgpa', 'profile', 'admin'];

export function AppShell({ activePage, onNavigate, children }: AppShellProps) {
  const { profile, user, isAdmin, theme, language, t, setTheme, setLanguage } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);

  const sidebarItems: { id: PageRoute; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { id: 'tasks', label: t.nav.tasks, icon: CheckSquare },
    { id: 'routine', label: t.nav.routine, icon: CalendarDays },
    { id: 'calendar', label: t.nav.calendar, icon: Calendar },
    { id: 'focus', label: t.nav.focus, icon: Timer },
    { id: 'cgpa', label: t.nav.cgpa, icon: GraduationCap },
    { id: 'notes', label: t.nav.notes, icon: FileText },
    { id: 'profile', label: t.nav.profile, icon: User },
    ...(isAdmin ? [{ id: 'admin' as PageRoute, label: t.nav.admin, icon: ShieldCheck }] : []),
  ];

  const mobilePrimaryItems: { id: PageRoute; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { id: 'tasks', label: t.nav.tasks, icon: CheckSquare },
    { id: 'routine', label: t.nav.routine, icon: CalendarDays },
    { id: 'notes', label: t.nav.notes, icon: FileText },
  ];

  const moreSheetItems: { id: PageRoute; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'calendar', label: t.nav.calendar, icon: Calendar },
    { id: 'focus', label: t.nav.focus, icon: Timer },
    { id: 'cgpa', label: t.nav.cgpa, icon: GraduationCap },
    { id: 'profile', label: t.nav.profile, icon: User },
    ...(isAdmin ? [{ id: 'admin' as PageRoute, label: t.nav.admin, icon: ShieldCheck }] : []),
  ];

  const isMoreActive = MORE_ROUTES.includes(activePage);

  const displayName = profile?.displayName || user?.displayName || 'Student';
  const email = profile?.email || user?.email || '';
  const photoURL = profile?.photoURL || user?.photoURL || '';
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const handleNavigate = (page: PageRoute) => {
    setMoreOpen(false);
    onNavigate(page);
  };

  return (
    <div className="study-canvas min-h-dvh flex flex-col lg:flex-row">
      {/* Desktop glass sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-dvh p-4">
        <div className="glass-panel flex h-full flex-col rounded-3xl p-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="flex items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.04]"
          >
            <PathshalaLogo className="h-9 w-9 shrink-0 shadow-md shadow-indigo-900/20 rounded-[10px]" />
            <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
              {t.appName}
            </span>
          </button>

          {/* Navigation with sliding active indicator */}
          <nav className="mt-6 flex-1 space-y-1 overflow-y-auto pr-0.5" aria-label="Primary navigation">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`relative flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-indigo-700 dark:text-indigo-200'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-2xl bg-indigo-500/10 ring-1 ring-indigo-500/15 dark:bg-indigo-400/15 dark:ring-indigo-400/20"
                    />
                  )}
                  <Icon className="relative z-10 h-4.5 w-4.5 shrink-0" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Install PWA button (auto-hides if installed/unsupported) */}
          <div className="mt-3 empty:hidden">
            <PWAInstallButton compact className="mb-2.5 w-full" />
          </div>

          {/* Quick theme & language controls */}
          <div className="mb-3 flex items-center justify-between gap-2 px-0.5">
            <button
              type="button"
              onClick={() => void setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? t.profile.lightMode : t.profile.darkMode}
              className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/60 text-xs font-medium text-slate-700 transition-colors hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
              <span>{theme === 'dark' ? t.profile.lightMode : t.profile.darkMode}</span>
            </button>
            <button
              type="button"
              onClick={() => void setLanguage(language === 'en' ? 'bn' : 'en')}
              className="flex h-9 flex-1 items-center justify-center rounded-xl border border-slate-200/80 bg-white/60 text-xs font-medium text-slate-700 transition-colors hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              {language === 'en' ? 'বাংলা' : 'English'}
            </button>
          </div>

          {/* Account summary */}
          <button
            type="button"
            onClick={() => handleNavigate('profile')}
            className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/55 p-2.5 text-left transition-colors hover:bg-white/85 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
          >
            {photoURL ? (
              <img
                src={photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="h-9 w-9 shrink-0 rounded-xl object-cover"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-xs font-semibold text-indigo-700 dark:bg-indigo-400/20 dark:text-indigo-200">
                {initials || 'S'}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                {displayName}
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {email}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile compact top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-md sm:backdrop-blur-xl lg:hidden dark:border-white/10 dark:bg-[#080D1A]/85">
        <button
          type="button"
          onClick={() => handleNavigate('dashboard')}
          className="flex items-center gap-2.5 whitespace-nowrap"
        >
          <PathshalaLogo className="h-8 w-8 rounded-[9px]" />
          <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {t.appName}
          </span>
        </button>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void setLanguage(language === 'en' ? 'bn' : 'en')}
            className="flex h-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/70 px-2.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
          >
            {language === 'en' ? 'বাংলা' : 'EN'}
          </button>
          <button
            type="button"
            onClick={() => void setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? t.profile.lightMode : t.profile.darkMode}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/70 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main content area */}
      <main className="flex-1 min-w-0 px-4 pt-5 pb-24 sm:px-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>

      {/* Mobile glass bottom navigation bar (5 crisp slots) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/88 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:backdrop-blur-xl lg:hidden dark:border-white/10 dark:bg-[#080D1A]/92"
      >
        <div className="mx-auto flex h-16 max-w-lg items-center justify-around">
          {mobilePrimaryItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`relative flex h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'text-indigo-700 dark:text-indigo-300'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="bottom-nav-active"
                    transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                    className="absolute inset-x-1.5 inset-y-1 rounded-2xl bg-indigo-500/10 dark:bg-indigo-400/15"
                  />
                )}
                <Icon className="relative z-10 h-5 w-5" />
                <span className="relative z-10 truncate max-w-[64px]">{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={`relative flex h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-medium transition-colors ${
              isMoreActive
                ? 'text-indigo-700 dark:text-indigo-300'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {isMoreActive && (
              <motion.span
                layoutId="bottom-nav-active"
                transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                className="absolute inset-x-1.5 inset-y-1 rounded-2xl bg-indigo-500/10 dark:bg-indigo-400/15"
              />
            )}
            <MoreHorizontal className="relative z-10 h-5 w-5" />
            <span className="relative z-10 truncate max-w-[64px]">{t.nav.more}</span>
          </button>
        </div>
      </nav>

      {/* Mobile "More" Bottom Sheet */}
      <ModalSheet
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title={t.nav.more}
        maxWidthClass="sm:max-w-sm"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            {moreSheetItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleNavigate(item.id)}
                  className={`flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition-colors ${
                    isActive
                      ? 'border-indigo-300 bg-indigo-50/80 text-indigo-700 dark:border-indigo-400/35 dark:bg-indigo-400/15 dark:text-indigo-200'
                      : 'border-slate-200/80 bg-white/70 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-sm font-medium">{item.label}</span>
                </motion.button>
              );
            })}
          </div>

          <div className="empty:hidden pt-1">
            <PWAInstallButton className="w-full" />
          </div>
        </div>
      </ModalSheet>
    </div>
  );
}
