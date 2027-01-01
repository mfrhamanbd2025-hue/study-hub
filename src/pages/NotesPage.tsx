import { useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  FileText,
  Pencil,
  Pin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStudyData } from '../context/StudyDataContext';
import { useToast } from '../context/ToastContext';
import { formatNumber, formatTimestampRelative } from '../lib/utils';
import { BLUEPRINT_LIMITS, type NoteItem } from '../types/models';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { ModalSheet } from '../components/ui/ModalSheet';
import { NotesSkeleton } from '../components/ui/Skeleton';

interface NoteFormState {
  title: string;
  subject: string;
  content: string;
  pinned: boolean;
}

const EMPTY_FORM: NoteFormState = {
  title: '',
  subject: '',
  content: '',
  pinned: false,
};

export function NotesPage() {
  const { language, t } = useAuth();
  const { notes, loading, error, retrySync, addNote, updateNote, togglePinNote, deleteNote } =
    useStudyData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('__all__');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<NoteItem | null>(null);
  const [deletingNote, setDeletingNote] = useState<NoteItem | null>(null);
  const [form, setForm] = useState<NoteFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const subjects = useMemo(() => {
    const unique = new Set<string>();
    for (const note of notes) {
      if (note.subject.trim()) unique.add(note.subject.trim());
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((note) => {
      if (selectedSubject !== '__all__' && note.subject.trim() !== selectedSubject) {
        return false;
      }
      if (!q) return true;
      return (
        note.title.toLowerCase().includes(q) ||
        note.subject.toLowerCase().includes(q) ||
        note.content.toLowerCase().includes(q)
      );
    });
  }, [notes, search, selectedSubject]);

  const pinnedNotes = filteredNotes.filter((n) => n.pinned);
  const regularNotes = filteredNotes.filter((n) => !n.pinned);

  const openCreate = () => {
    setEditingNote(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (note: NoteItem) => {
    setEditingNote(note);
    setForm({
      title: note.title,
      subject: note.subject,
      content: note.content,
      pinned: note.pinned,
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
      if (editingNote) {
        await updateNote(editingNote.id, form);
        showToast(t.notes.updatedToast, 'success');
      } else {
        await addNote(form);
        showToast(t.notes.createdToast, 'success');
      }
      setModalOpen(false);
    } catch {
      setFormError(t.common.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePin = async (note: NoteItem) => {
    await togglePinNote(note.id, !note.pinned);
    showToast(!note.pinned ? t.notes.pinnedToast : t.notes.unpinnedToast, 'info');
  };

  const handleConfirmDelete = async () => {
    if (!deletingNote) return;
    setSubmitting(true);
    try {
      await deleteNote(deletingNote.id);
      showToast(t.notes.deletedToast, 'info');
      setDeletingNote(null);
    } finally {
      setSubmitting(false);
    }
  };

  const renderCard = (note: NoteItem) => (
    <motion.article
      key={note.id}
      layout
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => openEdit(note)}
      className="glass-panel group flex cursor-pointer flex-col justify-between rounded-2xl p-5 transition-shadow"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold leading-snug text-slate-900 dark:text-slate-100">
            {note.title}
          </h3>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              void handlePin(note);
            }}
            aria-label={note.pinned ? t.notes.unpin : t.notes.pin}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors ${
              note.pinned
                ? 'bg-indigo-500/12 text-indigo-600 dark:bg-indigo-400/20 dark:text-indigo-300'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200'
            }`}
          >
            <Pin className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {note.subject || t.notes.allSubjects}
          {note.updatedAt ? (
            <>
              {' · '}
              <span className="tabular-nums">
                {formatTimestampRelative(note.updatedAt.toMillis?.() ?? null, language)}
              </span>
            </>
          ) : null}
        </p>

        {note.content && (
          <p className="mt-3 whitespace-pre-line line-clamp-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {note.content}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-end gap-1 border-t border-slate-200/60 pt-3 dark:border-white/[0.07]">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openEdit(note);
          }}
          aria-label={t.notes.editNote}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-slate-100"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setDeletingNote(note);
          }}
          aria-label={t.notes.deleteNote}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.article>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {t.notes.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t.notes.subtitle}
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
          <span>{t.notes.addNote}</span>
        </motion.button>
      </div>

      {/* Search & Subject Filters */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.notes.searchPlaceholder}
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

        {subjects.length > 0 && (
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/60 p-1 backdrop-blur-lg dark:border-white/10 dark:bg-slate-900/50">
            <button
              type="button"
              onClick={() => setSelectedSubject('__all__')}
              className={`relative rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedSubject === '__all__'
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {selectedSubject === '__all__' && (
                <motion.span
                  layoutId="notes-subject-tab"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  className="absolute inset-0 rounded-xl bg-white shadow-sm dark:bg-white/10"
                />
              )}
              <span className="relative z-10">{t.notes.allSubjects}</span>
            </button>
            {subjects.map((subj) => {
              const active = selectedSubject === subj;
              return (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSelectedSubject(subj)}
                  className={`relative rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="notes-subject-tab"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-xl bg-white shadow-sm dark:bg-white/10"
                    />
                  )}
                  <span className="relative z-10">{subj}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Notes Grid */}
      {loading ? (
        <NotesSkeleton />
      ) : error ? (
        <EmptyState
          icon={AlertCircle}
          title={t.common.errorTitle}
          description={t.common.errorGeneric}
          actionLabel={t.common.retry}
          onAction={retrySync}
        />
      ) : notes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={t.notes.emptyTitle}
          description={t.notes.emptyDesc}
          actionLabel={t.notes.addNote}
          onAction={openCreate}
        />
      ) : filteredNotes.length === 0 ? (
        <EmptyState
          icon={Search}
          title={t.notes.noMatchTitle}
          description={t.notes.noMatchDesc}
          actionLabel={t.common.clearSearch}
          onAction={() => {
            setSearch('');
            setSelectedSubject('__all__');
          }}
        />
      ) : (
        <div className="space-y-6">
          {pinnedNotes.length > 0 && (
            <section className="space-y-3">
              <h2 className="px-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.notes.pinnedSection}
              </h2>
              <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence initial={false}>
                  {pinnedNotes.map(renderCard)}
                </AnimatePresence>
              </motion.div>
            </section>
          )}

          {regularNotes.length > 0 && (
            <section className="space-y-3">
              {pinnedNotes.length > 0 && (
                <h2 className="px-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.notes.otherSection}
                </h2>
              )}
              <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence initial={false}>
                  {regularNotes.map(renderCard)}
                </AnimatePresence>
              </motion.div>
            </section>
          )}
        </div>
      )}

      {/* Note Editor Modal Sheet */}
      <ModalSheet
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingNote ? t.notes.editNote : t.notes.addNote}
        maxWidthClass="sm:max-w-2xl"
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.notes.fields.title}
              </label>
              <input
                type="text"
                value={form.title}
                maxLength={BLUEPRINT_LIMITS.noteTitle.max}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder={t.notes.fields.titlePlaceholder}
                className="glass-input"
                autoFocus
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.notes.fields.subject}{' '}
                <span className="font-normal text-slate-400">({t.common.optional})</span>
              </label>
              <input
                type="text"
                value={form.subject}
                maxLength={BLUEPRINT_LIMITS.noteSubject.max}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                placeholder={t.notes.fields.subjectPlaceholder}
                className="glass-input"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.notes.fields.content}
              </label>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {formatNumber(form.content.length, language)} /{' '}
                {formatNumber(BLUEPRINT_LIMITS.noteContent.max, language)}
              </span>
            </div>
            <textarea
              rows={9}
              value={form.content}
              maxLength={BLUEPRINT_LIMITS.noteContent.max}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              placeholder={t.notes.fields.contentPlaceholder}
              className="glass-input resize-y leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, pinned: !f.pinned }))}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                form.pinned
                  ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-700 dark:border-indigo-400/35 dark:bg-indigo-400/15 dark:text-indigo-200'
                  : 'border-slate-200 bg-white/60 text-slate-600 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300'
              }`}
            >
              <Pin className="h-3.5 w-3.5" />
              <span>{form.pinned ? t.notes.unpin : t.notes.pin}</span>
            </button>

            <div className="flex items-center gap-2.5">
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
                {submitting ? t.common.loading : editingNote ? t.common.save : t.common.create}
              </motion.button>
            </div>
          </div>

          {formError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {formError}
            </p>
          )}
        </form>
      </ModalSheet>

      <ConfirmDialog
        open={Boolean(deletingNote)}
        title={t.notes.deleteConfirmTitle}
        description={t.notes.deleteConfirmDesc}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        busy={submitting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeletingNote(null)}
      />
    </div>
  );
}
