import { useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CalendarDays,
  Clock,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStudyData } from '../context/StudyDataContext';
import { useToast } from '../context/ToastContext';
import {
  CLASS_COLOR_STYLES,
  formatNumber,
  formatTime12h,
  getTodayDayKey,
} from '../lib/utils';
import {
  BLUEPRINT_LIMITS,
  CLASS_COLORS,
  DAYS_OF_WEEK,
  type ClassColor,
  type ClassItem,
  type DayOfWeek,
} from '../types/models';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { ModalSheet } from '../components/ui/ModalSheet';
import { ListSkeleton } from '../components/ui/Skeleton';

interface ClassFormState {
  courseCode: string;
  courseTitle: string;
  instructor: string;
  room: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  color: ClassColor;
}

export function RoutinePage() {
  const { language, t } = useAuth();
  const { classes, loading, error, retrySync, addClass, updateClass, deleteClass } =
    useStudyData();
  const { showToast } = useToast();

  const todayKey = getTodayDayKey();
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(todayKey);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);
  const [deletingClass, setDeletingClass] = useState<ClassItem | null>(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<ClassFormState>({
    courseCode: '',
    courseTitle: '',
    instructor: '',
    room: '',
    dayOfWeek: todayKey,
    startTime: '09:00',
    endTime: '10:30',
    color: 'indigo',
  });

  const countsByDay = useMemo(() => {
    const counts: Record<DayOfWeek, number> = {
      saturday: 0,
      sunday: 0,
      monday: 0,
      tuesday: 0,
      wednesday: 0,
      thursday: 0,
      friday: 0,
    };
    for (const item of classes) {
      counts[item.dayOfWeek] += 1;
    }
    return counts;
  }, [classes]);

  const dayClasses = useMemo(
    () =>
      classes
        .filter((item) => item.dayOfWeek === selectedDay)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [classes, selectedDay]
  );

  const openCreate = () => {
    setEditingClass(null);
    setForm({
      courseCode: '',
      courseTitle: '',
      instructor: '',
      room: '',
      dayOfWeek: selectedDay,
      startTime: '09:00',
      endTime: '10:30',
      color: 'indigo',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item: ClassItem) => {
    setEditingClass(item);
    setForm({
      courseCode: item.courseCode,
      courseTitle: item.courseTitle,
      instructor: item.instructor,
      room: item.room,
      dayOfWeek: item.dayOfWeek,
      startTime: item.startTime,
      endTime: item.endTime,
      color: item.color,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.courseTitle.trim()) {
      setFormError(t.common.validationRequired);
      return;
    }
    if (
      !BLUEPRINT_LIMITS.time.pattern.test(form.startTime) ||
      !BLUEPRINT_LIMITS.time.pattern.test(form.endTime) ||
      form.endTime <= form.startTime
    ) {
      setFormError(t.routine.invalidTimeRange);
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      if (editingClass) {
        await updateClass(editingClass.id, form);
        showToast(t.routine.updatedToast, 'success');
      } else {
        await addClass(form);
        showToast(t.routine.createdToast, 'success');
      }
      setSelectedDay(form.dayOfWeek);
      setModalOpen(false);
    } catch {
      setFormError(t.common.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingClass) return;
    setSubmitting(true);
    try {
      await deleteClass(deletingClass.id);
      showToast(t.routine.deletedToast, 'info');
      setDeletingClass(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {t.routine.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t.routine.subtitle}
          </p>
        </div>
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-600/20 transition-colors hover:bg-indigo-500 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>{t.routine.addClass}</span>
        </motion.button>
      </div>

      {/* Sliding Day Tabs */}
      <div
        role="tablist"
        aria-label="Days of week"
        className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/60 p-1.5 backdrop-blur-lg dark:border-white/10 dark:bg-slate-900/50"
      >
        {DAYS_OF_WEEK.map((day) => {
          const active = selectedDay === day;
          const isToday = day === todayKey;
          const count = countsByDay[day];
          return (
            <button
              key={day}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setSelectedDay(day)}
              className={`relative flex flex-1 min-w-[66px] flex-col items-center justify-center rounded-xl px-3 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'text-indigo-700 dark:text-indigo-200'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="routine-day-tab"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  className="absolute inset-0 rounded-xl bg-white shadow-sm ring-1 ring-slate-200/80 dark:bg-white/10 dark:ring-white/10"
                />
              )}
              <span className="relative z-10">{t.routine.daysShort[day]}</span>
              <span className="relative z-10 mt-0.5 text-[11px] font-normal text-slate-400 tabular-nums dark:text-slate-400">
                {formatNumber(count, language)}
                {isToday ? ` · ${t.routine.todayBadge}` : ''}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Day Header */}
      <div className="flex items-baseline justify-between px-1">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {t.routine.days[selectedDay]}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {formatNumber(dayClasses.length, language)}{' '}
          {dayClasses.length === 1 ? t.routine.classOnDay : t.routine.classesOnDay}
        </p>
      </div>

      {/* Day Class Schedule */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedDay}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          {loading ? (
            <ListSkeleton rows={3} />
          ) : error ? (
            <EmptyState
              icon={AlertCircle}
              title={t.common.errorTitle}
              description={t.common.errorGeneric}
              actionLabel={t.common.retry}
              onAction={retrySync}
            />
          ) : dayClasses.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title={t.routine.noClassesDay}
              description={t.routine.noClassesDayDesc}
              actionLabel={t.routine.addClass}
              onAction={openCreate}
            />
          ) : (
            <ul className="space-y-3">
              {dayClasses.map((item, idx) => {
                const color = CLASS_COLOR_STYLES[item.color];
                return (
                  <motion.li
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, delay: idx * 0.04 }}
                    whileHover={{ y: -1 }}
                    className="glass-panel flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <div
                        className={`flex shrink-0 flex-col items-center justify-center rounded-2xl px-3.5 py-2.5 text-center tabular-nums ${color.softBg} ${color.text}`}
                      >
                        <span className="text-xs sm:text-sm font-semibold">
                          {formatTime12h(item.startTime, language)}
                        </span>
                        <span className="text-[11px] opacity-80">
                          {formatTime12h(item.endTime, language)}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`h-2 w-2 shrink-0 rounded-full ${color.dot}`} />
                          <p className="truncate text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
                            {item.courseTitle}
                          </p>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                          {item.courseCode && (
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                              {item.courseCode}
                            </span>
                          )}
                          {item.instructor && (
                            <span className="inline-flex items-center gap-1">
                              <User className="h-3.5 w-3.5" />
                              {item.instructor}
                            </span>
                          )}
                          {item.room && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" />
                              {item.room}
                            </span>
                          )}
                          {!item.instructor && !item.room && (
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Clock className="h-3.5 w-3.5" />
                              {formatTime12h(item.startTime, language)} –{' '}
                              {formatTime12h(item.endTime, language)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        aria-label={t.routine.editClass}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-slate-100"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingClass(item)}
                        aria-label={t.routine.deleteClass}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Add/Edit Class Modal Sheet */}
      <ModalSheet
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingClass ? t.routine.editClass : t.routine.addClass}
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.routine.fields.courseCode}
              </label>
              <input
                type="text"
                value={form.courseCode}
                maxLength={BLUEPRINT_LIMITS.courseCode.max}
                onChange={(e) => setForm((f) => ({ ...f, courseCode: e.target.value }))}
                placeholder={t.routine.fields.courseCodePlaceholder}
                className="glass-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.routine.fields.courseTitle}
              </label>
              <input
                type="text"
                value={form.courseTitle}
                maxLength={BLUEPRINT_LIMITS.courseTitle.max}
                onChange={(e) => setForm((f) => ({ ...f, courseTitle: e.target.value }))}
                placeholder={t.routine.fields.courseTitlePlaceholder}
                className="glass-input"
                autoFocus
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.routine.fields.instructor}{' '}
                <span className="font-normal text-slate-400">({t.common.optional})</span>
              </label>
              <input
                type="text"
                value={form.instructor}
                maxLength={BLUEPRINT_LIMITS.instructor.max}
                onChange={(e) => setForm((f) => ({ ...f, instructor: e.target.value }))}
                placeholder={t.routine.fields.instructorPlaceholder}
                className="glass-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.routine.fields.room}{' '}
                <span className="font-normal text-slate-400">({t.common.optional})</span>
              </label>
              <input
                type="text"
                value={form.room}
                maxLength={BLUEPRINT_LIMITS.room.max}
                onChange={(e) => setForm((f) => ({ ...f, room: e.target.value }))}
                placeholder={t.routine.fields.roomPlaceholder}
                className="glass-input"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.routine.fields.day}
              </label>
              <select
                value={form.dayOfWeek}
                onChange={(e) =>
                  setForm((f) => ({ ...f, dayOfWeek: e.target.value as DayOfWeek }))
                }
                className="glass-input"
              >
                {DAYS_OF_WEEK.map((day) => (
                  <option key={day} value={day}>
                    {t.routine.days[day]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.routine.fields.startTime}
              </label>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                className="glass-input tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.routine.fields.endTime}
              </label>
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
                className="glass-input tabular-nums"
              />
            </div>
          </div>

          <div>
            <span className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.routine.fields.accent}
            </span>
            <div className="flex items-center gap-2.5">
              {CLASS_COLORS.map((colorKey) => {
                const selected = form.color === colorKey;
                return (
                  <button
                    key={colorKey}
                    type="button"
                    aria-label={colorKey}
                    onClick={() => setForm((f) => ({ ...f, color: colorKey }))}
                    className={`h-8 w-8 rounded-full transition-transform ${
                      CLASS_COLOR_STYLES[colorKey].swatch
                    } ${
                      selected
                        ? 'scale-110 ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {formError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              {t.common.cancel}
            </button>
            <motion.button
              type="submit"
              whileTap={{ scale: 0.97 }}
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:opacity-60"
            >
              {submitting ? t.common.loading : editingClass ? t.common.save : t.common.create}
            </motion.button>
          </div>
        </form>
      </ModalSheet>

      <ConfirmDialog
        open={Boolean(deletingClass)}
        title={t.routine.deleteConfirmTitle}
        description={t.routine.deleteConfirmDesc}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        busy={submitting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeletingClass(null)}
      />
    </div>
  );
}
