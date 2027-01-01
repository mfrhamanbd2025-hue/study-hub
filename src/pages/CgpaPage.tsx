import { useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GraduationCap, Pencil, Plus, Trash2 } from 'lucide-react';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { ModalSheet } from '../components/ui/ModalSheet';
import { useAuth } from '../context/AuthContext';
import { useStudyData } from '../context/StudyDataContext';
import { useToast } from '../context/ToastContext';
import { toBanglaDigits } from '../lib/utils';
import {
  BLUEPRINT_LIMITS,
  GRADE_SCALE_PRESETS,
  type CgpaCourseItem,
} from '../types/models';

function calcGpa(items: CgpaCourseItem[]): { gpa: number; credits: number } {
  const credits = items.reduce((acc, c) => acc + c.credits, 0);
  if (credits <= 0) return { gpa: 0, credits: 0 };
  const weighted = items.reduce((acc, c) => acc + c.credits * c.gradePoint, 0);
  return { gpa: weighted / credits, credits };
}

function formatGpa(val: number, lang: 'en' | 'bn'): string {
  const raw = val.toFixed(2);
  return lang === 'bn' ? toBanglaDigits(raw) : raw;
}

function formatDecimal(val: number, lang: 'en' | 'bn'): string {
  const raw = Number.isInteger(val) ? String(val) : val.toFixed(1);
  return lang === 'bn' ? toBanglaDigits(raw) : raw;
}

function findGradeLabel(point: number): string {
  const exact = GRADE_SCALE_PRESETS.find((g) => Math.abs(g.point - point) < 0.005);
  return exact ? exact.label : '';
}

export function CgpaPage() {
  const { language, t } = useAuth();
  const { cgpaCourses, addCgpaCourse, updateCgpaCourse, deleteCgpaCourse } = useStudyData();
  const { showToast } = useToast();

  const [semesterFilter, setSemesterFilter] = useState<string>('__all__');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CgpaCourseItem | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CgpaCourseItem | null>(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [semester, setSemester] = useState('');
  const [credits, setCredits] = useState('3');
  const [gradePoint, setGradePoint] = useState('4');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const semesters = useMemo(() => {
    const set = new Set<string>();
    for (const c of cgpaCourses) {
      set.add(c.semester || t.cgpa.unassignedSemester);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [cgpaCourses, t.cgpa.unassignedSemester]);

  const activeCourses = useMemo(() => {
    if (semesterFilter === '__all__') return cgpaCourses;
    return cgpaCourses.filter(
      (c) => (c.semester || t.cgpa.unassignedSemester) === semesterFilter
    );
  }, [cgpaCourses, semesterFilter, t.cgpa.unassignedSemester]);

  const cumulative = useMemo(() => calcGpa(cgpaCourses), [cgpaCourses]);
  const semesterStats = useMemo(() => calcGpa(activeCourses), [activeCourses]);

  const openCreateModal = () => {
    setEditingCourse(null);
    setCode('');
    setName('');
    setSemester(semesterFilter !== '__all__' ? semesterFilter : '');
    setCredits('3');
    setGradePoint('3.75');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (course: CgpaCourseItem) => {
    setEditingCourse(course);
    setCode(course.code);
    setName(course.name);
    setSemester(course.semester);
    setCredits(String(course.credits));
    setGradePoint(String(course.gradePoint));
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError(t.common.validationRequired);
      return;
    }
    const parsedCredits = Number(credits);
    const parsedGrade = Number(gradePoint);
    if (
      !Number.isFinite(parsedCredits) ||
      parsedCredits < BLUEPRINT_LIMITS.cgpaCredits.min ||
      parsedCredits > BLUEPRINT_LIMITS.cgpaCredits.max ||
      !Number.isFinite(parsedGrade) ||
      parsedGrade < BLUEPRINT_LIMITS.cgpaGradePoint.min ||
      parsedGrade > BLUEPRINT_LIMITS.cgpaGradePoint.max
    ) {
      setFormError(t.cgpa.invalidNumbers);
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const payload = {
        code: code.trim(),
        name: name.trim(),
        semester: semester.trim(),
        credits: parsedCredits,
        gradePoint: parsedGrade,
      };
      if (editingCourse) {
        await updateCgpaCourse(editingCourse.id, payload);
        showToast(t.cgpa.updatedToast, 'success');
      } else {
        await addCgpaCourse(payload);
        showToast(t.cgpa.createdToast, 'success');
      }
      setModalOpen(false);
    } catch {
      showToast(t.common.errorGeneric, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteCgpaCourse(pendingDelete.id);
      showToast(t.cgpa.deletedToast, 'success');
      setPendingDelete(null);
    } catch {
      showToast(t.common.errorGeneric, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const ringSize = 148;
  const strokeWidth = 11;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const displayStats = semesterFilter === '__all__' ? cumulative : semesterStats;
  const ringRatio = Math.min(1, Math.max(0, displayStats.gpa / 4));
  const dashOffset = circumference * (1 - ringRatio);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {t.cgpa.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t.cgpa.subtitle}
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-600/20 transition-colors hover:bg-indigo-500 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>{t.cgpa.addCourse}</span>
        </motion.button>
      </div>

      {/* Live GPA Summary Card */}
      <section className="glass-panel grid items-center gap-6 rounded-3xl p-6 sm:grid-cols-12">
        <div className="flex items-center justify-center sm:col-span-4">
          <div
            className="relative inline-flex items-center justify-center"
            style={{ width: ringSize, height: ringSize }}
          >
            <svg
              width={ringSize}
              height={ringSize}
              viewBox={`0 0 ${ringSize} ${ringSize}`}
              className="-rotate-90"
              role="img"
              aria-label={`${formatGpa(displayStats.gpa, language)} / 4.00`}
            >
              <defs>
                <linearGradient id="ps-cgpa-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4F46E5" />
                  <stop offset="55%" stopColor="#1E4E8C" />
                  <stop offset="100%" stopColor="#0EA5B7" />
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
                stroke="url(#ps-cgpa-grad)"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
                {formatGpa(displayStats.gpa, language)}
              </span>
              <span className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {semesterFilter === '__all__' ? t.cgpa.cumulativeGpa : t.cgpa.semesterGpa}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:col-span-8 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/70 bg-white/55 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.cgpa.cumulativeGpa}</p>
            <p className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {formatGpa(cumulative.gpa, language)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
              {t.cgpa.scaleNote}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/70 bg-white/55 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.cgpa.totalCredits}</p>
            <p className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {formatDecimal(displayStats.credits, language)}
            </p>
          </div>
          <div className="col-span-2 rounded-2xl border border-slate-200/70 bg-white/55 p-4 sm:col-span-1 dark:border-white/[0.08] dark:bg-white/[0.03]">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.cgpa.totalCourses}</p>
            <p className="mt-1.5 text-2xl font-semibold text-slate-900 dark:text-white">
              <AnimatedCounter value={activeCourses.length} language={language} />
            </p>
          </div>
        </div>
      </section>

      {/* Semester Filter Tabs */}
      {semesters.length > 0 && (
        <div className="flex overflow-x-auto pb-1">
          <div className="inline-flex rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1 dark:border-white/10 dark:bg-slate-950/50">
            <button
              type="button"
              onClick={() => setSemesterFilter('__all__')}
              className={`relative rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                semesterFilter === '__all__'
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {semesterFilter === '__all__' && (
                <motion.span
                  layoutId="cgpa-semester-tab"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  className="absolute inset-0 rounded-xl bg-white shadow-sm dark:bg-white/15"
                />
              )}
              <span className="relative z-10">{t.cgpa.allSemesters}</span>
            </button>
            {semesters.map((sem) => {
              const active = semesterFilter === sem;
              return (
                <button
                  key={sem}
                  type="button"
                  onClick={() => setSemesterFilter(sem)}
                  className={`relative rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="cgpa-semester-tab"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-xl bg-white shadow-sm dark:bg-white/15"
                    />
                  )}
                  <span className="relative z-10">{sem}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Course List */}
      {activeCourses.length === 0 ? (
        <div className="glass-panel rounded-3xl p-8">
          <EmptyState
            icon={GraduationCap}
            title={t.cgpa.emptyTitle}
            description={t.cgpa.emptyDesc}
            actionLabel={t.cgpa.addCourse}
            onAction={openCreateModal}
          />
        </div>
      ) : (
        <ul className="space-y-3">
          <AnimatePresence initial={false}>
            {activeCourses.map((course) => {
              const letter = findGradeLabel(course.gradePoint);
              return (
                <motion.li
                  key={course.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="glass-panel flex items-center justify-between gap-4 rounded-2xl p-4 sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {course.code ? `${course.code} · ` : ''}
                      {course.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {course.semester || t.cgpa.unassignedSemester}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {formatDecimal(course.credits, language)} {t.cgpa.creditsLabel}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="text-right tabular-nums">
                      <p className="text-base font-semibold text-slate-900 dark:text-white">
                        {formatGpa(course.gradePoint, language)}
                      </p>
                      {letter && (
                        <p className="text-[11px] font-medium text-indigo-600 dark:text-indigo-300">
                          {letter}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(course)}
                        aria-label={t.cgpa.editCourse}
                        className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-slate-100"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(course)}
                        aria-label={t.cgpa.deleteCourse}
                        className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      {/* Add / Edit Course Modal */}
      <ModalSheet
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCourse ? t.cgpa.editCourse : t.cgpa.addCourse}
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.cgpa.fields.code} ({t.common.optional})
              </label>
              <input
                type="text"
                value={code}
                maxLength={BLUEPRINT_LIMITS.cgpaCode.max}
                onChange={(e) => setCode(e.target.value)}
                placeholder={t.cgpa.fields.codePlaceholder}
                className="glass-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.cgpa.fields.name}
              </label>
              <input
                type="text"
                value={name}
                maxLength={BLUEPRINT_LIMITS.cgpaName.max}
                onChange={(e) => {
                  setName(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder={t.cgpa.fields.namePlaceholder}
                className="glass-input"
                autoFocus
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.cgpa.fields.semester} ({t.common.optional})
              </label>
              <input
                type="text"
                value={semester}
                maxLength={BLUEPRINT_LIMITS.cgpaSemester.max}
                onChange={(e) => setSemester(e.target.value)}
                placeholder={t.cgpa.fields.semesterPlaceholder}
                className="glass-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.cgpa.fields.credits}
              </label>
              <input
                type="number"
                step="0.5"
                min={BLUEPRINT_LIMITS.cgpaCredits.min}
                max={BLUEPRINT_LIMITS.cgpaCredits.max}
                value={credits}
                onChange={(e) => {
                  setCredits(e.target.value);
                  if (formError) setFormError('');
                }}
                className="glass-input tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.cgpa.fields.gradePoint}
              </label>
              <input
                type="number"
                step="0.01"
                min={BLUEPRINT_LIMITS.cgpaGradePoint.min}
                max={BLUEPRINT_LIMITS.cgpaGradePoint.max}
                value={gradePoint}
                onChange={(e) => {
                  setGradePoint(e.target.value);
                  if (formError) setFormError('');
                }}
                className="glass-input tabular-nums"
              />
            </div>
          </div>

          {/* Quick Grade Letter Presets */}
          <div>
            <p className="mb-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.cgpa.fields.gradePreset}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {GRADE_SCALE_PRESETS.map((preset) => {
                const selected = Math.abs(Number(gradePoint) - preset.point) < 0.005;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setGradePoint(String(preset.point));
                      if (formError) setFormError('');
                    }}
                    className={`rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors tabular-nums ${
                      selected
                        ? 'bg-indigo-600 text-white'
                        : 'border border-slate-200/80 bg-white/70 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
                    }`}
                  >
                    {preset.label} ({formatGpa(preset.point, language)})
                  </button>
                );
              })}
            </div>
          </div>

          {formError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{formError}</p>
          )}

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
              {saving ? t.common.loading : editingCourse ? t.common.save : t.common.create}
            </motion.button>
          </div>
        </form>
      </ModalSheet>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={t.cgpa.deleteConfirmTitle}
        description={t.cgpa.deleteConfirmDesc}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        busy={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
