import { useMemo, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { Checkmark } from '../components/ui/Checkmark';
import { EmptyState } from '../components/ui/EmptyState';
import { ModalSheet } from '../components/ui/ModalSheet';
import { useAuth } from '../context/AuthContext';
import { useStudyData } from '../context/StudyDataContext';
import { useToast } from '../context/ToastContext';
import {
  formatISODateShort,
  formatNumber,
  getTodayISODate,
} from '../lib/utils';
import {
  BLUEPRINT_LIMITS,
  TASK_PRIORITIES,
  type TaskItem,
  type TaskPriority,
} from '../types/models';

function toISODate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function CalendarPage() {
  const { language, t } = useAuth();
  const { tasks, toggleTask, addTask } = useStudyData();
  const { showToast } = useToast();

  const todayISO = getTodayISODate();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayISO);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const tasksByDate = useMemo(() => {
    const map = new Map<string, TaskItem[]>();
    for (const task of tasks) {
      if (!task.deadline) continue;
      const list = map.get(task.deadline) ?? [];
      list.push(task);
      map.set(task.deadline, list);
    }
    return map;
  }, [tasks]);

  const monthLabel = useMemo(() => {
    const d = new Date(viewYear, viewMonth, 1);
    return new Intl.DateTimeFormat(language === 'bn' ? 'bn-BD' : 'en-US', {
      month: 'long',
      year: 'numeric',
    }).format(d);
  }, [language, viewMonth, viewYear]);

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  const dueThisMonth = useMemo(
    () => tasks.filter((task) => task.deadline.startsWith(monthPrefix)).length,
    [monthPrefix, tasks]
  );

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: ({ iso: string; day: number } | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push({ iso: toISODate(viewYear, viewMonth, day), day });
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  }, [viewMonth, viewYear]);

  const selectedTasks = tasksByDate.get(selectedDate) ?? [];

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    const d = new Date();
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setSelectedDate(todayISO);
  };

  const handleOpenAddModal = () => {
    setTitle('');
    setCourse('');
    setDescription('');
    setPriority('medium');
    setFormError('');
    setModalOpen(true);
  };

  const handleCreateTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError(t.common.validationRequired);
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      await addTask({
        title,
        course,
        description,
        deadline: selectedDate,
        priority,
      });
      showToast(t.tasks.createdToast, 'success');
      setModalOpen(false);
    } catch {
      showToast(t.common.errorGeneric, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleTask = async (id: string, current: boolean) => {
    try {
      await toggleTask(id, !current);
      showToast(!current ? t.tasks.completedToast : t.tasks.reopenedToast, 'success');
    } catch {
      showToast(t.common.errorGeneric, 'error');
    }
  };

  const dotColor = (task: TaskItem) => {
    if (task.completed) return 'bg-emerald-500/70';
    if (task.priority === 'high') return 'bg-rose-500';
    if (task.priority === 'medium') return 'bg-indigo-500';
    return 'bg-sky-500';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          {t.calendar.title}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {t.calendar.subtitle}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Monthly Grid */}
        <section className="glass-panel rounded-3xl p-5 sm:p-6 lg:col-span-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                {monthLabel}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {formatNumber(dueThisMonth, language)} {t.calendar.totalDueMonth}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleJumpToday}
                className="rounded-xl border border-slate-200/80 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                {t.calendar.today}
              </button>
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label={t.calendar.prevMonth}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/80 bg-white/70 text-slate-700 transition-colors hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label={t.calendar.nextMonth}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/80 bg-white/70 text-slate-700 transition-colors hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 pb-2 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {t.calendar.weekdaysShort.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="aspect-square rounded-2xl" />;
              }
              const dayTasks = tasksByDate.get(cell.iso) ?? [];
              const isSelected = cell.iso === selectedDate;
              const isToday = cell.iso === todayISO;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedDate(cell.iso)}
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl border transition-colors ${
                    isSelected
                      ? 'border-indigo-500/40 text-indigo-700 dark:border-indigo-400/50 dark:text-indigo-200'
                      : isToday
                        ? 'border-teal-400/50 bg-teal-500/5 text-slate-900 dark:border-teal-400/40 dark:bg-teal-400/10 dark:text-white'
                        : 'border-transparent text-slate-700 hover:bg-slate-900/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="cal-selected-day"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-2xl bg-indigo-500/12 dark:bg-indigo-400/18"
                    />
                  )}
                  <span className="relative z-10 text-xs sm:text-sm font-medium tabular-nums">
                    {formatNumber(cell.day, language)}
                  </span>
                  {dayTasks.length > 0 && (
                    <div className="relative z-10 mt-1 flex items-center justify-center gap-0.5">
                      {dayTasks.slice(0, 3).map((dt) => (
                        <span
                          key={dt.id}
                          className={`h-1.5 w-1.5 rounded-full ${dotColor(dt)}`}
                        />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Date Detail Panel */}
        <section className="glass-panel flex flex-col rounded-3xl p-5 sm:p-6 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                {t.calendar.tasksDueOn}
              </p>
              <h2 className="mt-0.5 text-lg font-semibold text-slate-900 dark:text-white">
                {formatISODateShort(selectedDate, language)}
              </h2>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleOpenAddModal}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 transition-colors hover:bg-indigo-500"
              aria-label={t.calendar.addTaskOnDay}
            >
              <Plus className="h-4.5 w-4.5" />
            </motion.button>
          </div>

          <div className="flex-1">
            {selectedTasks.length === 0 ? (
              <EmptyState
                icon={CalendarIcon}
                title={t.calendar.noTasksDay}
                description={t.calendar.noTasksDayDesc}
                actionLabel={t.calendar.addTaskOnDay}
                onAction={handleOpenAddModal}
              />
            ) : (
              <ul className="space-y-2.5">
                {selectedTasks.map((task) => (
                  <motion.li
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-3 rounded-2xl border border-slate-200/70 bg-white/55 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.03]"
                  >
                    <div className="pt-0.5">
                      <Checkmark
                        checked={task.completed}
                        onToggle={() => void handleToggleTask(task.id, task.completed)}
                        label={task.title}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium ${
                          task.completed
                            ? 'text-slate-400 line-through dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                        {task.course && <span>{task.course}</span>}
                        {task.course && <span aria-hidden="true">·</span>}
                        <span
                          className={
                            !task.completed && task.priority === 'high'
                              ? 'font-medium text-rose-600 dark:text-rose-400'
                              : ''
                          }
                        >
                          {t.tasks.priorities[task.priority]}
                        </span>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* Add Task on Selected Date Modal */}
      <ModalSheet
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t.calendar.addTaskOnDay}
        description={formatISODateShort(selectedDate, language)}
      >
        <form onSubmit={(e) => void handleCreateTask(e)} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.tasks.fields.title}
            </label>
            <input
              type="text"
              value={title}
              maxLength={BLUEPRINT_LIMITS.taskTitle.max}
              onChange={(e) => {
                setTitle(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder={t.tasks.fields.titlePlaceholder}
              className="glass-input"
              autoFocus
            />
            {formError && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{formError}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.tasks.fields.course}
              </label>
              <input
                type="text"
                value={course}
                maxLength={BLUEPRINT_LIMITS.taskCourse.max}
                onChange={(e) => setCourse(e.target.value)}
                placeholder={t.tasks.fields.coursePlaceholder}
                className="glass-input"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.tasks.fields.priority}
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="glass-input"
              >
                {TASK_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {t.tasks.priorities[p]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.tasks.fields.description} ({t.common.optional})
            </label>
            <textarea
              rows={3}
              value={description}
              maxLength={BLUEPRINT_LIMITS.taskDescription.max}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.tasks.fields.descriptionPlaceholder}
              className="glass-input resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              {t.common.cancel}
            </button>
            <motion.button
              type="submit"
              whileTap={{ scale: 0.97 }}
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-500 disabled:opacity-60"
            >
              {saving ? t.common.loading : t.common.create}
            </motion.button>
          </div>
        </form>
      </ModalSheet>
    </div>
  );
}
