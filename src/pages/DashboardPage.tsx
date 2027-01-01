import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckSquare,
  Clock,
  FileText,
  MapPin,
  Megaphone,
  Plus,
  Timer,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStudyData } from '../context/StudyDataContext';
import { useToast } from '../context/ToastContext';
import {
  CLASS_COLOR_STYLES,
  formatFullDate,
  formatISODateShort,
  formatNumber,
  formatTime12h,
  formatTimestampRelative,
  getGreetingKey,
  getTodayDayKey,
  getTodayISODate,
  getTomorrowISODate,
} from '../lib/utils';
import type { PageRoute } from '../types/models';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { Checkmark } from '../components/ui/Checkmark';
import { EmptyState } from '../components/ui/EmptyState';
import { ProgressRing } from '../components/ui/ProgressRing';
import { DashboardSkeleton } from '../components/ui/Skeleton';
import { WeeklyProgressChart } from '../components/ui/WeeklyProgressChart';

interface DashboardPageProps {
  onNavigate: (page: PageRoute) => void;
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { profile, user, language, t } = useAuth();
  const {
    tasks,
    classes,
    notes,
    focusSessions,
    announcements,
    loading,
    error,
    retrySync,
    toggleTask,
    seedStarterSemester,
  } = useStudyData();
  const { showToast } = useToast();
  const [seeding, setSeeding] = useState(false);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertCircle}
        title={t.common.errorTitle}
        description={t.common.errorGeneric}
        actionLabel={t.common.retry}
        onAction={retrySync}
      />
    );
  }

  const firstName = (profile?.displayName || user?.displayName || 'Student').split(/\s+/)[0];
  const greeting = t.dashboard[getGreetingKey()];
  const todayKey = getTodayDayKey();
  const todayISO = getTodayISODate();
  const tomorrowISO = getTomorrowISODate();

  const todayClasses = classes
    .filter((item) => item.dayOfWeek === todayKey)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const pendingTasks = tasks.filter((item) => !item.completed);
  const completedCount = tasks.length - pendingTasks.length;
  const topPending = pendingTasks.slice(0, 5);
  const isCompletelyEmpty = tasks.length === 0 && classes.length === 0 && notes.length === 0;

  const handleToggle = async (id: string, current: boolean) => {
    await toggleTask(id, !current);
    showToast(!current ? t.tasks.completedToast : t.tasks.reopenedToast, 'success');
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedStarterSemester();
      showToast(t.common.seededToast, 'success');
    } finally {
      setSeeding(false);
    }
  };

  const kpis = [
    { label: t.dashboard.todaysClasses, value: todayClasses.length, target: 'routine' as PageRoute },
    { label: t.dashboard.pendingTasks, value: pendingTasks.length, target: 'tasks' as PageRoute },
    { label: t.dashboard.completedTasks, value: completedCount, target: 'tasks' as PageRoute },
    { label: t.dashboard.savedNotes, value: notes.length, target: 'notes' as PageRoute },
  ];

  const getDeadlineText = (deadline: string) => {
    if (!deadline) return '';
    if (deadline < todayISO) return t.tasks.overdue;
    if (deadline === todayISO) return t.tasks.dueToday;
    if (deadline === tomorrowISO) return t.tasks.dueTomorrow;
    return formatISODateShort(deadline, language);
  };

  return (
    <div className="space-y-6">
      {/* Top Overview Grid */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="glass-panel rounded-3xl p-6 lg:col-span-2 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                {formatFullDate(language)}
              </p>
              <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                {greeting}, {firstName}
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {t.dashboard.subtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('tasks')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs sm:text-sm font-medium text-white shadow-sm shadow-indigo-600/20 transition-colors hover:bg-indigo-500 whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span>{t.dashboard.addTask}</span>
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('notes')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/75 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 transition-colors hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 whitespace-nowrap"
              >
                <FileText className="h-4 w-4" />
                <span>{t.dashboard.quickAddNote}</span>
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('focus')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200/80 bg-teal-50/75 px-3.5 py-2 text-xs sm:text-sm font-medium text-teal-800 transition-colors hover:bg-teal-100 dark:border-teal-400/25 dark:bg-teal-400/15 dark:text-teal-200 dark:hover:bg-teal-400/25 whitespace-nowrap"
              >
                <Timer className="h-4 w-4" />
                <span>{t.dashboard.quickFocus}</span>
              </motion.button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {kpis.map((kpi) => (
              <motion.button
                key={kpi.label}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate(kpi.target)}
                className="rounded-2xl border border-slate-200/70 bg-white/60 p-3.5 text-left transition-colors hover:bg-white/90 dark:border-white/[0.08] dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
              >
                <p className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  <AnimatedCounter value={kpi.value} language={language} />
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                  {kpi.label}
                </p>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Animated Progress Ring */}
        <div className="glass-panel flex items-center justify-between gap-4 rounded-3xl p-6">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.dashboard.todayProgress}
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 tabular-nums">
              {formatNumber(completedCount, language)} {t.dashboard.ofTasks}{' '}
              {formatNumber(tasks.length, language)} {t.dashboard.tasksCompletedLabel}
            </p>
            <div className="mt-4 h-1.5 w-32 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-sky-500"
                initial={{ width: 0 }}
                animate={{
                  width: `${tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0}%`,
                }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
          <ProgressRing
            completed={completedCount}
            total={tasks.length}
            language={language}
            label={t.dashboard.tasksCompletedLabel}
            size={122}
          />
        </div>
      </div>

      {/* Weekly Progress Chart */}
      <WeeklyProgressChart focusSessions={focusSessions} tasks={tasks} />

      {/* Live Announcements from Admin */}
      {announcements.length > 0 && (
        <section className="glass-panel rounded-3xl p-5 sm:p-6">
          <div className="mb-3.5 flex items-center gap-2">
            <Megaphone className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.dashboard.announcementsHeading}
            </h2>
          </div>
          <ul className="space-y-2.5">
            {announcements.slice(0, 4).map((item, idx) => (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.04 }}
                className="rounded-2xl border border-slate-200/70 bg-white/55 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]"
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                  <span
                    className={`font-medium ${
                      item.priority === 'urgent'
                        ? 'text-rose-600 dark:text-rose-400'
                        : item.priority === 'important'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-indigo-600 dark:text-indigo-400'
                    }`}
                  >
                    {t.admin.priorities[item.priority]}
                  </span>
                  {item.updatedAt && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatTimestampRelative(
                          item.updatedAt.toMillis?.() ?? null,
                          language
                        )}
                      </span>
                    </>
                  )}
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.title}
                </p>
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.body}
                </p>
              </motion.li>
            ))}
          </ul>
        </section>
      )}

      {/* Optional starter prompt strictly on explicit button press when brand new */}
      {isCompletelyEmpty && (
        <div className="glass-panel flex flex-col items-start justify-between gap-4 rounded-3xl px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.tasks.emptyTitle}
            </h3>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              {t.tasks.emptyDesc}
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            disabled={seeding}
            onClick={() => void handleSeed()}
            className="rounded-xl border border-indigo-200 bg-indigo-50/80 px-4 py-2 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100 disabled:opacity-60 whitespace-nowrap dark:border-indigo-400/25 dark:bg-indigo-400/15 dark:text-indigo-200 dark:hover:bg-indigo-400/25"
          >
            {seeding ? t.common.loading : t.common.seedStarter}
          </motion.button>
        </div>
      )}

      {/* Main Split: Today's Schedule + Up Next Tasks */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Today's Classes */}
        <section className="glass-panel rounded-3xl p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.dashboard.classesTodayHeading}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('routine')}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 transition-colors hover:text-indigo-500 dark:text-indigo-400"
            >
              <span>{t.dashboard.viewAll}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {todayClasses.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200/90 px-5 py-10 text-center dark:border-white/10">
              <CalendarDays className="h-6 w-6 text-slate-400" />
              <p className="mt-2.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                {t.dashboard.noClassesToday}
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                {t.dashboard.noClassesTodayDesc}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('routine')}
                className="mt-4 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
              >
                {t.dashboard.addClass}
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {todayClasses.map((item, idx) => {
                const color = CLASS_COLOR_STYLES[item.color];
                return (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, delay: idx * 0.04 }}
                    className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200/70 bg-white/55 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${color.dot}`} />
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {item.courseCode ? `${item.courseCode} · ` : ''}
                          {item.courseTitle}
                        </p>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="h-3.5 w-3.5" />
                          {formatTime12h(item.startTime, language)} –{' '}
                          {formatTime12h(item.endTime, language)}
                        </span>
                        {item.room && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {item.room}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Up Next Pending Tasks */}
        <section className="glass-panel rounded-3xl p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.dashboard.pendingTasksHeading}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 transition-colors hover:text-indigo-500 dark:text-indigo-400"
            >
              <span>{t.dashboard.viewAll}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {topPending.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200/90 px-5 py-10 text-center dark:border-white/10">
              <CheckSquare className="h-6 w-6 text-emerald-500" />
              <p className="mt-2.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                {t.dashboard.allCaughtUp}
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
                {t.dashboard.allCaughtUpDesc}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="mt-4 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-500"
              >
                {t.dashboard.addTask}
              </button>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {topPending.map((task, idx) => {
                const dueLabel = getDeadlineText(task.deadline);
                const isOverdue = Boolean(task.deadline && task.deadline < todayISO);
                return (
                  <motion.li
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, delay: idx * 0.04 }}
                    className="flex items-start gap-3.5 rounded-2xl border border-slate-200/70 bg-white/55 p-3.5 transition-colors hover:bg-white/85 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:bg-white/[0.07]"
                  >
                    <div className="pt-0.5">
                      <Checkmark
                        checked={task.completed}
                        onToggle={() => void handleToggle(task.id, task.completed)}
                        label={task.title}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {task.title}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {task.course && <span>{task.course}</span>}
                        {task.course && (dueLabel || task.priority === 'high') && (
                          <span aria-hidden="true">·</span>
                        )}
                        {dueLabel && (
                          <span
                            className={
                              isOverdue
                                ? 'font-medium text-rose-600 dark:text-rose-400'
                                : 'tabular-nums'
                            }
                          >
                            {dueLabel}
                          </span>
                        )}
                        {dueLabel && task.priority === 'high' && (
                          <span aria-hidden="true">·</span>
                        )}
                        {task.priority === 'high' && (
                          <span className="font-medium text-amber-700 dark:text-amber-400">
                            {t.tasks.priorities.high}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
