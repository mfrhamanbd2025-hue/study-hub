import { useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckSquare,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStudyData } from '../context/StudyDataContext';
import { useToast } from '../context/ToastContext';
import {
  formatISODateShort,
  formatNumber,
  getTodayISODate,
  getTomorrowISODate,
} from '../lib/utils';
import {
  BLUEPRINT_LIMITS,
  TASK_PRIORITIES,
  type TaskItem,
  type TaskPriority,
} from '../types/models';
import { Checkmark } from '../components/ui/Checkmark';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { ModalSheet } from '../components/ui/ModalSheet';
import { ListSkeleton } from '../components/ui/Skeleton';

type TaskFilter = 'all' | 'pending' | 'completed' | 'high';

interface TaskFormState {
  title: string;
  course: string;
  deadline: string;
  priority: TaskPriority;
  description: string;
}

const EMPTY_FORM: TaskFormState = {
  title: '',
  course: '',
  deadline: '',
  priority: 'medium',
  description: '',
};

export function TasksPage() {
  const { language, t } = useAuth();
  const { tasks, loading, error, retrySync, addTask, updateTask, toggleTask, deleteTask } =
    useStudyData();
  const { showToast } = useToast();

  const [filter, setFilter] = useState<TaskFilter>('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [form, setForm] = useState<TaskFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingTask, setDeletingTask] = useState<TaskItem | null>(null);

  const todayISO = getTodayISODate();
  const tomorrowISO = getTomorrowISODate();

  const filterTabs: { id: TaskFilter; label: string; count: number }[] = useMemo(() => {
    const pending = tasks.filter((x) => !x.completed).length;
    const completed = tasks.filter((x) => x.completed).length;
    const high = tasks.filter((x) => x.priority === 'high' && !x.completed).length;
    return [
      { id: 'all', label: t.tasks.filters.all, count: tasks.length },
      { id: 'pending', label: t.tasks.filters.pending, count: pending },
      { id: 'completed', label: t.tasks.filters.completed, count: completed },
      { id: 'high', label: t.tasks.filters.high, count: high },
    ];
  }, [tasks, t.tasks.filters]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((task) => {
      if (filter === 'pending' && task.completed) return false;
      if (filter === 'completed' && !task.completed) return false;
      if (filter === 'high' && (task.priority !== 'high' || task.completed)) return false;
      if (!q) return true;
      return (
        task.title.toLowerCase().includes(q) ||
        task.course.toLowerCase().includes(q) ||
        task.description.toLowerCase().includes(q)
      );
    });
  }, [tasks, filter, search]);

  const openCreate = () => {
    setEditingTask(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (task: TaskItem) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      course: task.course,
      deadline: task.deadline,
      priority: task.priority,
      description: task.description,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError(t.common.validationRequired);
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      if (editingTask) {
        await updateTask(editingTask.id, {
          ...form,
          completed: editingTask.completed,
        });
        showToast(t.tasks.updatedToast, 'success');
      } else {
        await addTask(form);
        showToast(t.tasks.createdToast, 'success');
      }
      setModalOpen(false);
    } catch {
      setFormError(t.common.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setSubmitting(true);
    try {
      await deleteTask(deletingTask.id);
      showToast(t.tasks.deletedToast, 'info');
      setDeletingTask(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (task: TaskItem) => {
    await toggleTask(task.id, !task.completed);
    showToast(!task.completed ? t.tasks.completedToast : t.tasks.reopenedToast, 'success');
  };

  const getDeadlineMeta = (deadline: string, completed: boolean) => {
    if (!deadline) return { text: t.tasks.noDeadline, overdue: false };
    if (!completed && deadline < todayISO) {
      return { text: `${t.tasks.overdue} · ${formatISODateShort(deadline, language)}`, overdue: true };
    }
    if (deadline === todayISO) return { text: t.tasks.dueToday, overdue: false };
    if (deadline === tomorrowISO) return { text: t.tasks.dueTomorrow, overdue: false };
    return { text: formatISODateShort(deadline, language), overdue: false };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {t.tasks.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t.tasks.subtitle}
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
          <span>{t.tasks.addTask}</span>
        </motion.button>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div
          role="tablist"
          aria-label="Filter tasks"
          className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/60 p-1 backdrop-blur-lg dark:border-white/10 dark:bg-slate-900/50"
        >
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`relative rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="tasks-filter-tab"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-sm dark:bg-white/10"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <span>{tab.label}</span>
                  <span className="text-[11px] text-slate-400 dark:text-slate-400 tabular-nums">
                    {formatNumber(tab.count, language)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.tasks.searchPlaceholder}
            className="glass-input pl-10 pr-9"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label={t.common.clearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <ListSkeleton rows={5} />
      ) : error ? (
        <EmptyState
          icon={AlertCircle}
          title={t.common.errorTitle}
          description={t.common.errorGeneric}
          actionLabel={t.common.retry}
          onAction={retrySync}
        />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title={t.tasks.emptyTitle}
          description={t.tasks.emptyDesc}
          actionLabel={t.tasks.addTask}
          onAction={openCreate}
        />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={Search}
          title={t.tasks.emptyFilterTitle}
          description={t.tasks.emptyFilterDesc}
          actionLabel={t.common.clearSearch}
          onAction={() => {
            setFilter('all');
            setSearch('');
          }}
        />
      ) : (
        <motion.ul layout className="space-y-3">
          <AnimatePresence initial={false}>
            {filteredTasks.map((task) => {
              const dueMeta = getDeadlineMeta(task.deadline, task.completed);
              return (
                <motion.li
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 12, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16 } }}
                  whileHover={{ y: -1 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className={`glass-panel flex items-start gap-3.5 rounded-2xl p-4 sm:p-5 transition-opacity ${
                    task.completed ? 'opacity-70' : ''
                  }`}
                >
                  <div className="pt-0.5">
                    <Checkmark
                      checked={task.completed}
                      onToggle={() => void handleToggle(task)}
                      label={task.title}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm sm:text-base font-medium leading-snug transition-colors ${
                        task.completed
                          ? 'text-slate-500 line-through dark:text-slate-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="mt-1 line-clamp-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        {task.description}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      {task.course && (
                        <>
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {task.course}
                          </span>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 tabular-nums ${
                          dueMeta.overdue
                            ? 'font-medium text-rose-600 dark:text-rose-400'
                            : ''
                        }`}
                      >
                        {dueMeta.overdue && <AlertCircle className="h-3.5 w-3.5" />}
                        {dueMeta.text}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          task.priority === 'high'
                            ? 'font-medium text-amber-700 dark:text-amber-400'
                            : task.priority === 'low'
                              ? 'text-slate-500 dark:text-slate-400'
                              : 'text-indigo-700 dark:text-indigo-300'
                        }
                      >
                        {t.tasks.priorities[task.priority]}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(task)}
                      aria-label={t.tasks.editTask}
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-slate-100"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingTask(task)}
                      aria-label={t.tasks.deleteTask}
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>
      )}

      {/* Add/Edit Task Modal Sheet */}
      <ModalSheet
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? t.tasks.editTask : t.tasks.addTask}
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.tasks.fields.title}
            </label>
            <input
              type="text"
              value={form.title}
              maxLength={BLUEPRINT_LIMITS.taskTitle.max}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder={t.tasks.fields.titlePlaceholder}
              className="glass-input"
              autoFocus
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.tasks.fields.course}{' '}
                <span className="font-normal text-slate-400">({t.common.optional})</span>
              </label>
              <input
                type="text"
                value={form.course}
                maxLength={BLUEPRINT_LIMITS.taskCourse.max}
                onChange={(e) => setForm((f) => ({ ...f, course: e.target.value }))}
                placeholder={t.tasks.fields.coursePlaceholder}
                className="glass-input"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.tasks.fields.deadline}{' '}
                <span className="font-normal text-slate-400">({t.common.optional})</span>
              </label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
                className="glass-input tabular-nums"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.tasks.fields.priority}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {TASK_PRIORITIES.map((prio) => {
                const active = form.priority === prio;
                return (
                  <button
                    key={prio}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, priority: prio }))}
                    className={`rounded-xl border px-3 py-2 text-xs sm:text-sm font-medium transition-colors ${
                      active
                        ? 'border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-400/15 dark:text-indigo-200'
                        : 'border-slate-200 bg-white/60 text-slate-600 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.08]'
                    }`}
                  >
                    {t.tasks.priorities[prio]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.tasks.fields.description}{' '}
              <span className="font-normal text-slate-400">({t.common.optional})</span>
            </label>
            <textarea
              rows={3}
              value={form.description}
              maxLength={BLUEPRINT_LIMITS.taskDescription.max}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder={t.tasks.fields.descriptionPlaceholder}
              className="glass-input resize-none"
            />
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
              {submitting ? t.common.loading : editingTask ? t.common.save : t.common.create}
            </motion.button>
          </div>
        </form>
      </ModalSheet>

      <ConfirmDialog
        open={Boolean(deletingTask)}
        title={t.tasks.deleteConfirmTitle}
        description={t.tasks.deleteConfirmDesc}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        busy={submitting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeletingTask(null)}
      />
    </div>
  );
}
