import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Globe, Lock, LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BLUEPRINT_LIMITS, type LanguageCode, type ThemeMode } from '../types/models';
import { PWAInstallButton } from '../components/ui/PWAInstallButton';

export function ProfilePage() {
  const {
    profile,
    user,
    theme,
    language,
    t,
    setTheme,
    setLanguage,
    updateAcademicProfile,
    signOut,
  } = useAuth();
  const { showToast } = useToast();

  const [displayName, setDisplayName] = useState(profile?.displayName || user?.displayName || '');
  const [university, setUniversity] = useState(profile?.university || '');
  const [department, setDepartment] = useState(profile?.department || '');
  const [semester, setSemester] = useState(profile?.semester || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName || user?.displayName || '');
    setUniversity(profile.university || '');
    setDepartment(profile.department || '');
    setSemester(profile.semester || '');
  }, [profile, user]);

  const email = profile?.email || user?.email || '';
  const photoURL = profile?.photoURL || user?.photoURL || '';
  const initials = (displayName || 'S')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateAcademicProfile({
        displayName,
        university,
        department,
        semester,
      });
      showToast(t.profile.savedToast, 'success');
    } catch {
      showToast(t.common.errorGeneric, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTheme = async (next: ThemeMode) => {
    try {
      await setTheme(next);
    } catch {
      showToast(t.common.errorGeneric, 'error');
    }
  };

  const handleLanguage = async (next: LanguageCode) => {
    try {
      await setLanguage(next);
    } catch {
      showToast(t.common.errorGeneric, 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          {t.profile.title}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {t.profile.subtitle}
        </p>
      </div>

      {/* Identity Overview */}
      <section className="glass-panel flex flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
        {photoURL ? (
          <img
            src={photoURL}
            alt={displayName}
            referrerPolicy="no-referrer"
            className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-2 ring-white/80 dark:ring-white/10"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/15 text-xl font-semibold text-indigo-700 dark:bg-indigo-400/20 dark:text-indigo-200">
            {initials || 'S'}
          </div>
        )}
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold text-slate-900 dark:text-white">
            {displayName || 'Student'}
          </h2>
          <p className="truncate text-sm text-slate-500 dark:text-slate-400">{email}</p>
          {(university || department || semester) && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {[university, department, semester].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
      </section>

      {/* Preferences: Theme & Language */}
      <section className="glass-panel rounded-3xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.profile.preferences}
          </h2>
          <PWAInstallButton compact />
        </div>

        {/* Theme Switch */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {t.profile.appearance}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {t.profile.appearanceDesc}
            </p>
          </div>
          <div className="inline-flex rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1 dark:border-white/10 dark:bg-slate-950/50 self-start sm:self-auto">
            {(['light', 'dark'] as ThemeMode[]).map((mode) => {
              const active = theme === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => void handleTheme(mode)}
                  className={`relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="theme-toggle-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-xl bg-white shadow-sm dark:bg-white/15"
                    />
                  )}
                  {mode === 'light' ? (
                    <Sun className="relative z-10 h-3.5 w-3.5" />
                  ) : (
                    <Moon className="relative z-10 h-3.5 w-3.5" />
                  )}
                  <span className="relative z-10">
                    {mode === 'light' ? t.profile.lightMode : t.profile.darkMode}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="h-px bg-slate-200/70 dark:bg-white/[0.08]" />

        {/* Language Switch */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {t.profile.language}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {t.profile.languageDesc}
            </p>
          </div>
          <div className="inline-flex rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1 dark:border-white/10 dark:bg-slate-950/50 self-start sm:self-auto">
            {(['en', 'bn'] as LanguageCode[]).map((code) => {
              const active = language === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => void handleLanguage(code)}
                  className={`relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="lang-toggle-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-xl bg-white shadow-sm dark:bg-white/15"
                    />
                  )}
                  <Globe className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">
                    {code === 'en' ? t.profile.english : t.profile.bangla}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Academic Info Form */}
      <section className="glass-panel rounded-3xl p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
          {t.profile.academicInfo}
        </h2>
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.profile.displayName}
              </label>
              <input
                type="text"
                value={displayName}
                maxLength={BLUEPRINT_LIMITS.displayName.max}
                onChange={(e) => setDisplayName(e.target.value)}
                className="glass-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.profile.email}
              </label>
              <input
                type="email"
                value={email}
                readOnly
                className="glass-input cursor-not-allowed opacity-70"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.profile.university}
              </label>
              <input
                type="text"
                value={university}
                maxLength={BLUEPRINT_LIMITS.university.max}
                onChange={(e) => setUniversity(e.target.value)}
                placeholder={t.profile.universityPlaceholder}
                className="glass-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.profile.department}
              </label>
              <input
                type="text"
                value={department}
                maxLength={BLUEPRINT_LIMITS.department.max}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder={t.profile.departmentPlaceholder}
                className="glass-input"
              />
            </div>
          </div>

          <div className="sm:max-w-xs">
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.profile.semester}
            </label>
            <input
              type="text"
              value={semester}
              maxLength={BLUEPRINT_LIMITS.semester.max}
              onChange={(e) => setSemester(e.target.value)}
              placeholder={t.profile.semesterPlaceholder}
              className="glass-input"
            />
          </div>

          <div className="pt-2">
            <motion.button
              type="submit"
              whileTap={{ scale: 0.97 }}
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-600/20 transition-colors hover:bg-indigo-500 disabled:opacity-60"
            >
              {saving ? t.profile.saving : t.profile.saveProfile}
            </motion.button>
          </div>
        </form>
      </section>

      {/* Account & Sign Out */}
      <section className="glass-panel flex flex-col items-start justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.profile.account}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {t.profile.accountNote} {t.profile.signOutDesc}
            </p>
          </div>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => void signOut()}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-2.5 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-100 whitespace-nowrap dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
        >
          <LogOut className="h-4 w-4" />
          <span>{t.profile.signOut}</span>
        </motion.button>
      </section>
    </div>
  );
}
