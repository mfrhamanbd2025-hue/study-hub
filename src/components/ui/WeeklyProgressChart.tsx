import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { formatNumber } from '../../lib/utils';
import type { FocusSessionItem, TaskItem } from '../../types/models';

interface WeeklyProgressChartProps {
  focusSessions: FocusSessionItem[];
  tasks: TaskItem[];
}

function getPastSevenDays(): { iso: string; shortLabel: Record<'en' | 'bn', string> }[] {
  const days: { iso: string; shortLabel: Record<'en' | 'bn', string> }[] = [];
  const enFmt = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
  const bnFmt = new Intl.DateTimeFormat('bn-BD', { weekday: 'short' });
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    days.push({
      iso: `${y}-${m}-${day}`,
      shortLabel: {
        en: enFmt.format(d),
        bn: bnFmt.format(d),
      },
    });
  }
  return days;
}

export function WeeklyProgressChart({
  focusSessions,
  tasks,
}: WeeklyProgressChartProps) {
  const { language, t } = useAuth();
  const [mode, setMode] = useState<'focus' | 'tasks'>('focus');

  const days = useMemo(() => getPastSevenDays(), []);

  const data = useMemo(() => {
    const focusMap = new Map<string, number>();
    for (const s of focusSessions) {
      focusMap.set(s.date, (focusMap.get(s.date) ?? 0) + s.durationMinutes);
    }

    const taskMap = new Map<string, number>();
    for (const task of tasks) {
      if (!task.completed) continue;
      const ms = task.updatedAt?.toMillis?.();
      if (!ms) continue;
      const d = new Date(ms);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      taskMap.set(iso, (taskMap.get(iso) ?? 0) + 1);
    }

    return days.map((day) => ({
      ...day,
      focus: focusMap.get(day.iso) ?? 0,
      tasks: taskMap.get(day.iso) ?? 0,
    }));
  }, [days, focusSessions, tasks]);

  const values = data.map((d) => (mode === 'focus' ? d.focus : d.tasks));
  const maxVal = Math.max(mode === 'focus' ? 30 : 2, ...values);
  const totalVal = values.reduce((acc, v) => acc + v, 0);

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.charts.weeklyTitle}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {formatNumber(totalVal, language)}{' '}
            {mode === 'focus' ? t.charts.minutesThisWeek : t.charts.tasksThisWeek}
          </p>
        </div>

        <div className="inline-flex self-start rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1 sm:self-auto dark:border-white/10 dark:bg-slate-950/50">
          {(
            [
              { id: 'focus', label: t.charts.focusTab },
              { id: 'tasks', label: t.charts.tasksTab },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`relative rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="weekly-chart-tab"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-sm dark:bg-white/15"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightweight compositor-animated bar chart */}
      <div className="mt-6 grid h-40 grid-cols-7 items-end gap-2 sm:gap-3">
        {data.map((item, idx) => {
          const val = mode === 'focus' ? item.focus : item.tasks;
          const pct = Math.max(val > 0 ? 12 : 4, Math.round((val / maxVal) * 100));
          const isToday = idx === data.length - 1;
          return (
            <div key={item.iso} className="group flex h-full flex-col items-center justify-end gap-2">
              <span className="text-[11px] font-medium text-slate-500 opacity-80 transition-opacity group-hover:opacity-100 tabular-nums dark:text-slate-400">
                {val > 0 ? formatNumber(val, language) : '·'}
              </span>
              <div className="relative flex w-full flex-1 items-end justify-center">
                <motion.div
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: pct / 100 }}
                  transition={{ duration: 0.36, delay: idx * 0.03, ease: [0.16, 1, 0.3, 1] }}
                  style={{ originY: 1 }}
                  className={`h-full w-full max-w-[38px] rounded-xl ${
                    val === 0
                      ? 'bg-slate-200/70 dark:bg-white/[0.06]'
                      : isToday
                        ? 'bg-gradient-to-t from-indigo-600 via-sky-500 to-teal-400 shadow-sm shadow-indigo-500/20'
                        : 'bg-gradient-to-t from-indigo-500/80 to-sky-400/80 dark:from-indigo-400/70 dark:to-teal-400/70'
                  }`}
                />
              </div>
              <span
                className={`text-[11px] whitespace-nowrap ${
                  isToday
                    ? 'font-semibold text-indigo-600 dark:text-indigo-300'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {item.shortLabel[language]}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
