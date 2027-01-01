import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { WeeklyProgressChart } from '../components/ui/WeeklyProgressChart';
import { useAuth } from '../context/AuthContext';
import { useStudyData } from '../context/StudyDataContext';
import { useToast } from '../context/ToastContext';
import {
  formatISODateShort,
  formatNumber,
  getTodayISODate,
  toBanglaDigits,
} from '../lib/utils';
import { BLUEPRINT_LIMITS, type FocusSessionItem } from '../types/models';

type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

const MODE_DEFAULTS: Record<TimerMode, number> = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
};

const QUICK_FOCUS_PRESETS = [15, 25, 45, 60];

function playCompletionChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + i * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.14 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.6);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 1500);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

function formatClock(totalSeconds: number, lang: 'en' | 'bn'): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  const raw = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return lang === 'bn' ? toBanglaDigits(raw) : raw;
}

export function FocusPage() {
  const { language, t } = useAuth();
  const { focusSessions, tasks, addFocusSession, deleteFocusSession } = useStudyData();
  const { showToast } = useToast();

  const [mode, setMode] = useState<TimerMode>('focus');
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [subject, setSubject] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(25 * 60);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<FocusSessionItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const endTimeRef = useRef<number | null>(null);
  const completingRef = useRef(false);

  const modeDurationMinutes = mode === 'focus' ? focusMinutes : MODE_DEFAULTS[mode];
  const totalSeconds = modeDurationMinutes * 60;
  const elapsedSeconds = Math.max(0, totalSeconds - remainingSeconds);
  const progress = totalSeconds > 0 ? Math.min(1, elapsedSeconds / totalSeconds) : 0;

  const persistFocusSession = useCallback(
    async (minutesToSave: number) => {
      const clamped = Math.max(
        BLUEPRINT_LIMITS.focusMinutes.min,
        Math.min(BLUEPRINT_LIMITS.focusMinutes.max, Math.round(minutesToSave))
      );
      setSaving(true);
      try {
        await addFocusSession({
          durationMinutes: clamped,
          subject: subject.trim(),
          date: getTodayISODate(),
        });
        showToast(t.focus.sessionSavedToast, 'success');
      } catch {
        showToast(t.common.errorGeneric, 'error');
      } finally {
        setSaving(false);
      }
    },
    [addFocusSession, showToast, subject, t.common.errorGeneric, t.focus.sessionSavedToast]
  );

  const handleComplete = useCallback(async () => {
    if (completingRef.current) return;
    completingRef.current = true;
    setIsRunning(false);
    endTimeRef.current = null;
    playCompletionChime();

    if (mode === 'focus') {
      await persistFocusSession(focusMinutes);
    } else {
      showToast(t.focus.breakDoneToast, 'success');
    }

    setRemainingSeconds(modeDurationMinutes * 60);
    completingRef.current = false;
  }, [focusMinutes, mode, modeDurationMinutes, persistFocusSession, showToast, t.focus.breakDoneToast]);

  useEffect(() => {
    if (!isRunning) return;
    if (endTimeRef.current === null) {
      endTimeRef.current = Date.now() + remainingSeconds * 1000;
    }

    const tick = () => {
      if (endTimeRef.current === null) return;
      const nextRemaining = Math.ceil((endTimeRef.current - Date.now()) / 1000);
      if (nextRemaining <= 0) {
        setRemainingSeconds(0);
        void handleComplete();
      } else {
        setRemainingSeconds(nextRemaining);
      }
    };

    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, handleComplete]);

  const handleModeChange = (nextMode: TimerMode) => {
    setIsRunning(false);
    endTimeRef.current = null;
    setMode(nextMode);
    const mins = nextMode === 'focus' ? focusMinutes : MODE_DEFAULTS[nextMode];
    setRemainingSeconds(mins * 60);
  };

  const handleSetFocusMinutes = (mins: number) => {
    const safe = Math.max(5, Math.min(90, Math.round(mins)));
    setFocusMinutes(safe);
    if (mode === 'focus' && !isRunning) {
      endTimeRef.current = null;
      setRemainingSeconds(safe * 60);
    }
  };

  const handleToggleRun = () => {
    if (isRunning) {
      setIsRunning(false);
      endTimeRef.current = null;
    } else {
      if (remainingSeconds <= 0) {
        setRemainingSeconds(totalSeconds);
        endTimeRef.current = Date.now() + totalSeconds * 1000;
      } else {
        endTimeRef.current = Date.now() + remainingSeconds * 1000;
      }
      setIsRunning(true);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    endTimeRef.current = null;
    setRemainingSeconds(totalSeconds);
  };

  const handleLogNow = async () => {
    if (mode !== 'focus' || saving) return;
    setIsRunning(false);
    endTimeRef.current = null;
    const loggedMinutes =
      elapsedSeconds >= 60 ? Math.round(elapsedSeconds / 60) : focusMinutes;
    await persistFocusSession(loggedMinutes);
    setRemainingSeconds(focusMinutes * 60);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteFocusSession(pendingDelete.id);
      showToast(t.focus.sessionDeletedToast, 'success');
      setPendingDelete(null);
    } catch {
      showToast(t.common.errorGeneric, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const todayISO = getTodayISODate();
  const todayMinutes = useMemo(
    () =>
      focusSessions
        .filter((s) => s.date === todayISO)
        .reduce((acc, s) => acc + s.durationMinutes, 0),
    [focusSessions, todayISO]
  );

  const ringSize = 248;
  const strokeWidth = 12;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const modeGradient =
    mode === 'focus'
      ? { id: 'ps-focus-grad', from: '#4F46E5', mid: '#1E4E8C', to: '#0EA5B7' }
      : mode === 'shortBreak'
        ? { id: 'ps-short-grad', from: '#0D9488', mid: '#10B981', to: '#34D399' }
        : { id: 'ps-long-grad', from: '#0284C7', mid: '#0EA5E9', to: '#38BDF8' };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          {t.focus.title}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {t.focus.subtitle}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Timer Card */}
        <section className="glass-panel flex flex-col items-center rounded-3xl p-6 sm:p-8 lg:col-span-7">
          {/* Mode Tabs */}
          <div className="inline-flex rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1 dark:border-white/10 dark:bg-slate-950/50">
            {(
              [
                { id: 'focus', label: t.focus.modes.focus },
                { id: 'shortBreak', label: t.focus.modes.shortBreak },
                { id: 'longBreak', label: t.focus.modes.longBreak },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleModeChange(tab.id)}
                  className={`relative rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="focus-mode-tab"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-xl bg-white shadow-sm dark:bg-white/15"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Circular Timer Ring */}
          <div
            className="relative my-8 flex items-center justify-center"
            style={{ width: ringSize, height: ringSize }}
          >
            <svg
              width={ringSize}
              height={ringSize}
              viewBox={`0 0 ${ringSize} ${ringSize}`}
              className="-rotate-90"
              role="img"
              aria-label={formatClock(remainingSeconds, language)}
            >
              <defs>
                <linearGradient id={modeGradient.id} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={modeGradient.from} />
                  <stop offset="55%" stopColor={modeGradient.mid} />
                  <stop offset="100%" stopColor={modeGradient.to} />
                </linearGradient>
              </defs>
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                className="text-slate-200/80 dark:text-white/10"
              />
              <motion.circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                fill="none"
                stroke={`url(#${modeGradient.id})`}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-5xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-[3.4rem] dark:text-white">
                {formatClock(remainingSeconds, language)}
              </span>
              <span className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.focus.modes[mode]}
              </span>
            </div>
          </div>

          {/* Primary Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleToggleRun}
              className="inline-flex min-w-[132px] items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition-colors hover:bg-indigo-500"
            >
              {isRunning ? (
                <>
                  <Pause className="h-4.5 w-4.5" />
                  <span>{t.focus.pause}</span>
                </>
              ) : (
                <>
                  <Play className="h-4.5 w-4.5" />
                  <span>{elapsedSeconds > 0 && remainingSeconds < totalSeconds ? t.focus.resume : t.focus.start}</span>
                </>
              )}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleReset}
              aria-label={t.focus.reset}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200/90 bg-white/75 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t.focus.reset}</span>
            </motion.button>

            {mode === 'focus' && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                disabled={saving}
                onClick={() => void handleLogNow()}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-teal-200/80 bg-teal-50/80 px-4 py-3 text-sm font-medium text-teal-800 transition-colors hover:bg-teal-100 disabled:opacity-60 dark:border-teal-400/25 dark:bg-teal-400/15 dark:text-teal-200 dark:hover:bg-teal-400/25"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{t.focus.completeNow}</span>
              </motion.button>
            )}
          </div>

          {/* Subject & Custom Focus Length */}
          <div className="mt-7 grid w-full max-w-md gap-4 border-t border-slate-200/70 pt-5 sm:grid-cols-2 dark:border-white/[0.08]">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.focus.subjectLabel}
              </label>
              <input
                type="text"
                value={subject}
                maxLength={BLUEPRINT_LIMITS.focusSubject.max}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={t.focus.subjectPlaceholder}
                className="glass-input"
              />
            </div>

            {mode === 'focus' && (
              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {t.focus.customMinutes}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {QUICK_FOCUS_PRESETS.map((preset) => {
                    const selected = focusMinutes === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        disabled={isRunning}
                        onClick={() => handleSetFocusMinutes(preset)}
                        className={`rounded-xl px-2.5 py-1 text-xs font-medium transition-colors tabular-nums disabled:opacity-50 ${
                          selected
                            ? 'bg-indigo-600 text-white'
                            : 'border border-slate-200/80 bg-white/60 text-slate-600 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
                        }`}
                      >
                        {formatNumber(preset, language)}m
                      </button>
                    );
                  })}
                  <input
                    type="number"
                    min={5}
                    max={90}
                    disabled={isRunning}
                    aria-label={t.focus.customMinutes}
                    value={focusMinutes}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isFinite(val)) handleSetFocusMinutes(val);
                    }}
                    className="glass-input !w-16 !rounded-xl !px-2 !py-1 text-center text-xs tabular-nums disabled:opacity-50"
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Stats & Weekly Chart */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="glass-panel rounded-3xl p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.focus.todayMinutes}
              </p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                <AnimatedCounter
                  value={todayMinutes}
                  language={language}
                  suffix={` ${t.focus.minutesShort}`}
                />
              </p>
            </div>
            <div className="glass-panel rounded-3xl p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.focus.totalSessions}
              </p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                <AnimatedCounter value={focusSessions.length} language={language} />
              </p>
            </div>
          </div>

          <WeeklyProgressChart focusSessions={focusSessions} tasks={tasks} />
        </div>
      </div>

      {/* Study History List */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {t.focus.historyHeading}
        </h2>

        {focusSessions.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              icon={Clock}
              title={t.focus.emptyHistory}
              description={t.focus.emptyHistoryDesc}
            />
          </div>
        ) : (
          <ul className="mt-4 space-y-2.5">
            <AnimatePresence initial={false}>
              {focusSessions.slice(0, 25).map((session) => (
                <motion.li
                  key={session.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/70 bg-white/55 px-4 py-3 dark:border-white/[0.08] dark:bg-white/[0.03]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {session.subject || t.focus.generalStudy}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatISODateShort(session.date, language)}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {formatNumber(session.durationMinutes, language)} {t.focus.minutesShort}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(session)}
                    aria-label={t.focus.deleteSession}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={t.focus.deleteSession}
        description={
          pendingDelete
            ? `${pendingDelete.subject || t.focus.generalStudy} · ${formatNumber(
                pendingDelete.durationMinutes,
                language
              )} ${t.focus.minutesShort}`
            : ''
        }
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        busy={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
