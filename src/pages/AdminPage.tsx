import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  AlertCircle,
  Lock,
  Megaphone,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStudyData } from '../context/StudyDataContext';
import { useToast } from '../context/ToastContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { formatNumber, formatTimestampRelative } from '../lib/utils';
import {
  ANNOUNCEMENT_PRIORITIES,
  BLUEPRINT_LIMITS,
  type AnnouncementItem,
  type AnnouncementPriority,
  type UserProfile,
} from '../types/models';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { ModalSheet } from '../components/ui/ModalSheet';
import { ListSkeleton } from '../components/ui/Skeleton';

interface AnnouncementFormState {
  title: string;
  body: string;
  priority: AnnouncementPriority;
}

const EMPTY_FORM: AnnouncementFormState = {
  title: '',
  body: '',
  priority: 'normal',
};

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function AdminPage() {
  const { isAdmin, authReady, language, t } = useAuth();
  const {
    announcements,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  } = useStudyData();
  const { showToast } = useToast();

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'users' | 'announcements'>('users');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] =
    useState<AnnouncementItem | null>(null);
  const [deletingAnnouncement, setDeletingAnnouncement] =
    useState<AnnouncementItem | null>(null);
  const [form, setForm] = useState<AnnouncementFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Subscribe to basic user directory only when verified admin
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setUsers([]);
      setUsersLoading(false);
      return;
    }

    setUsersLoading(true);
    setUsersError(null);

    const path = 'users';
    const q = query(
      collection(db, path),
      where('theme', 'in', ['light', 'dark']),
      limit(200)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => d.data() as UserProfile);
        list.sort((a, b) => {
          const aTime = a.lastActiveAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.lastActiveAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
        setUsers(list);
        setUsersLoading(false);
      },
      (err) => {
        setUsersError(err.message);
        setUsersLoading(false);
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, isAdmin]);

  const activeRecentlyCount = useMemo(() => {
    const cutoff = Date.now() - SEVEN_DAYS_MS;
    return users.filter((u) => {
      const ms = u.lastActiveAt?.toMillis?.() ?? 0;
      return ms >= cutoff;
    }).length;
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  if (!isAdmin) {
    return (
      <EmptyState
        icon={Lock}
        title={t.admin.accessDeniedTitle}
        description={t.admin.accessDeniedDesc}
      />
    );
  }

  const openCreateAnnouncement = () => {
    setEditingAnnouncement(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditAnnouncement = (item: AnnouncementItem) => {
    setEditingAnnouncement(item);
    setForm({
      title: item.title,
      body: item.body,
      priority: item.priority,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmitAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) {
      setFormError(t.common.validationRequired);
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      if (editingAnnouncement) {
        await updateAnnouncement(editingAnnouncement.id, form);
        showToast(t.admin.updatedToast, 'success');
      } else {
        await addAnnouncement(form);
        showToast(t.admin.createdToast, 'success');
      }
      setModalOpen(false);
    } catch {
      setFormError(t.common.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingAnnouncement) return;
    setSubmitting(true);
    try {
      await deleteAnnouncement(deletingAnnouncement.id);
      showToast(t.admin.deletedToast, 'info');
      setDeletingAnnouncement(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
            <ShieldCheck className="h-4 w-4" />
            <span>{t.nav.admin}</span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {t.admin.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t.admin.subtitle}
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={openCreateAnnouncement}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-600/20 transition-colors hover:bg-indigo-500 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>{t.admin.newAnnouncement}</span>
        </motion.button>
      </div>

      {/* KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-panel rounded-3xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.admin.totalUsers}
          </p>
          <p className="mt-1.5 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            <AnimatedCounter value={users.length} language={language} />
          </p>
        </div>
        <div className="glass-panel rounded-3xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.admin.activeRecently}
          </p>
          <p className="mt-1.5 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            <AnimatedCounter value={activeRecentlyCount} language={language} />
          </p>
        </div>
        <div className="glass-panel rounded-3xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.admin.publishedAnnouncements}
          </p>
          <p className="mt-1.5 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            <AnimatedCounter value={announcements.length} language={language} />
          </p>
        </div>
      </div>

      {/* Privacy guarantee note */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs leading-relaxed text-emerald-900 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <span>{t.admin.privacyNotice}</span>
      </div>

      {/* Sliding Section Tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          className="inline-flex rounded-2xl border border-slate-200/80 bg-white/60 p-1 backdrop-blur-lg dark:border-white/10 dark:bg-slate-900/50 self-start"
        >
          {(
            [
              { id: 'users', label: t.admin.usersHeading, count: users.length },
              {
                id: 'announcements',
                label: t.admin.announcementsHeading,
                count: announcements.length,
              },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-section-tab"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-sm dark:bg-white/10"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <span>{tab.label}</span>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {formatNumber(tab.count, language)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {activeTab === 'users' && (
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.admin.searchUsersPlaceholder}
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
        )}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'users' ? (
          <motion.section
            key="users"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {usersLoading ? (
              <ListSkeleton rows={5} />
            ) : usersError ? (
              <EmptyState
                icon={AlertCircle}
                title={t.common.errorTitle}
                description={t.common.errorGeneric}
              />
            ) : users.length === 0 ? (
              <EmptyState
                icon={Users}
                title={t.admin.noUsers}
                description={t.admin.privacyNotice}
              />
            ) : filteredUsers.length === 0 ? (
              <EmptyState
                icon={Search}
                title={t.admin.noUsersMatch}
                description={t.tasks.emptyFilterDesc}
                actionLabel={t.common.clearSearch}
                onAction={() => setSearch('')}
              />
            ) : (
              <div className="glass-panel overflow-hidden rounded-3xl">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200/80 text-xs font-medium text-slate-500 dark:border-white/10 dark:text-slate-400">
                        <th className="px-5 py-3.5">{t.admin.colName}</th>
                        <th className="px-5 py-3.5">{t.admin.colEmail}</th>
                        <th className="px-5 py-3.5">{t.admin.colJoined}</th>
                        <th className="px-5 py-3.5">{t.admin.colLastActive}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.07]">
                      {filteredUsers.map((student) => {
                        const initials = (student.displayName || 'S')
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((p) => p[0]?.toUpperCase() ?? '')
                          .join('');
                        const joinedMs = student.createdAt?.toMillis?.() ?? null;
                        const activeMs = student.lastActiveAt?.toMillis?.() ?? null;
                        return (
                          <tr
                            key={student.uid}
                            className="transition-colors hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.03]"
                          >
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                {student.photoURL ? (
                                  <img
                                    src={student.photoURL}
                                    alt={student.displayName}
                                    referrerPolicy="no-referrer"
                                    className="h-8 w-8 shrink-0 rounded-xl object-cover"
                                  />
                                ) : (
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-xs font-semibold text-indigo-700 dark:bg-indigo-400/20 dark:text-indigo-200">
                                    {initials || 'S'}
                                  </span>
                                )}
                                <span className="font-medium text-slate-900 dark:text-slate-100">
                                  {student.displayName}
                                </span>
                              </div>
                            </td>
                            <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                              {student.email}
                            </td>
                            <td className="px-5 py-3.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                              {joinedMs
                                ? formatTimestampRelative(joinedMs, language)
                                : t.admin.never}
                            </td>
                            <td className="px-5 py-3.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                              {activeMs
                                ? formatTimestampRelative(activeMs, language)
                                : t.admin.never}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </motion.section>
        ) : (
          <motion.section
            key="announcements"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {announcements.length === 0 ? (
              <EmptyState
                icon={Megaphone}
                title={t.admin.emptyAnnouncementsTitle}
                description={t.admin.emptyAnnouncementsDesc}
                actionLabel={t.admin.newAnnouncement}
                onAction={openCreateAnnouncement}
              />
            ) : (
              <motion.ul layout className="space-y-3">
                <AnimatePresence initial={false}>
                  {announcements.map((item) => (
                    <motion.li
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.2 }}
                      className="glass-panel flex items-start justify-between gap-4 rounded-2xl p-5"
                    >
                      <div className="min-w-0 flex-1">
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
                          <span aria-hidden="true">·</span>
                          <span>{item.authorName}</span>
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
                        <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                          {item.title}
                        </h3>
                        <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {item.body}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditAnnouncement(item)}
                          aria-label={t.admin.editAnnouncement}
                          className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-slate-100"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingAnnouncement(item)}
                          aria-label={t.admin.deleteAnnouncement}
                          className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Publish / Edit Announcement Modal Sheet */}
      <ModalSheet
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingAnnouncement
            ? t.admin.editAnnouncement
            : t.admin.newAnnouncement
        }
      >
        <form onSubmit={(e) => void handleSubmitAnnouncement(e)} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.admin.fields.title}
            </label>
            <input
              type="text"
              value={form.title}
              maxLength={BLUEPRINT_LIMITS.announcementTitle.max}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder={t.admin.fields.titlePlaceholder}
              className="glass-input"
              autoFocus
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.admin.fields.priority}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {ANNOUNCEMENT_PRIORITIES.map((prio) => {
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
                    {t.admin.priorities[prio]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.admin.fields.body}
              </label>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {formatNumber(form.body.length, language)} /{' '}
                {formatNumber(BLUEPRINT_LIMITS.announcementBody.max, language)}
              </span>
            </div>
            <textarea
              rows={5}
              value={form.body}
              maxLength={BLUEPRINT_LIMITS.announcementBody.max}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              placeholder={t.admin.fields.bodyPlaceholder}
              className="glass-input resize-none leading-relaxed"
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
              {submitting
                ? t.common.loading
                : editingAnnouncement
                  ? t.common.save
                  : t.admin.publish}
            </motion.button>
          </div>
        </form>
      </ModalSheet>

      <ConfirmDialog
        open={Boolean(deletingAnnouncement)}
        title={t.admin.deleteConfirmTitle}
        description={t.admin.deleteConfirmDesc}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        busy={submitting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeletingAnnouncement(null)}
      />
    </div>
  );
}
