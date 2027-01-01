import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  GraduationCap,
  Lock,
  Moon,
  Sun,
  Timer,
} from 'lucide-react';
import { PathshalaLogo } from '../components/ui/PathshalaLogo';
import { PWAInstallButton } from '../components/ui/PWAInstallButton';
import { useAuth } from '../context/AuthContext';
import { toBanglaDigits } from '../lib/utils';

const HERO_IMAGE = '/src/assets/images/study_hub_hero_desk_1798798716629.jpg';
const LIBRARY_IMAGE = '/src/assets/images/study_hub_library_ambient_1798798716723.jpg';

const PREVIEW_BARS = [42, 68, 55, 88, 62, 95, 76];

function GoogleMark() {
  return (
    <svg className="h-4.5 w-4.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function LandingPage() {
  const { t, theme, language, signingIn, authError, signInWithGoogle, setTheme, setLanguage } =
    useAuth();
  const [heroImgError, setHeroImgError] = useState(false);
  const [libraryImgError, setLibraryImgError] = useState(false);

  const featureIcons = [CalendarDays, Timer, GraduationCap];
  const sampleTimer = language === 'bn' ? toBanglaDigits('25:00') : '25:00';
  const sampleGpa = language === 'bn' ? toBanglaDigits('3.82') : '3.82';

  return (
    <div className="study-canvas min-h-dvh">
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-md sm:backdrop-blur-xl dark:border-white/10 dark:bg-[#080D1A]/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            <PathshalaLogo className="h-8.5 w-8.5 rounded-[9px] shadow-sm shadow-indigo-900/20" />
            <span>{t.appName}</span>
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
            aria-label="Landing navigation"
          >
            <a
              href="#features"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.landing.featuresNav}
            </a>
            <a
              href="#workflow"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.landing.workflowNav}
            </a>
            <a
              href="#privacy"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.landing.privacyNav}
            </a>
          </nav>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => void signInWithGoogle()}
            disabled={signingIn}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap shrink-0 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            <GoogleMark />
            <span>{signingIn ? t.landing.signingIn : t.landing.signInCta}</span>
          </motion.button>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Hero Split */}
        <section className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-6"
          >
            <p className="text-sm font-medium text-indigo-600 dark:text-teal-300">
              {t.landing.heroKicker}
            </p>
            <h1 className="mt-3 text-balance text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08] dark:text-white">
              <span className="brand-gradient-text">{t.appName}</span>
              <span className="block mt-1.5 text-slate-900 dark:text-white">
                {t.landing.heroTitle}
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              {t.landing.heroSubtitle}
            </p>

            {authError && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-medium">{t.landing.authErrorTitle}</p>
                  <p className="mt-0.5 text-xs opacity-90">{authError}</p>
                </div>
              </motion.div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => void signInWithGoogle()}
                disabled={signingIn}
                className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#28236E] via-[#1E4E8C] to-[#0EA5B7] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-900/25 transition-opacity hover:opacity-95 disabled:opacity-60 whitespace-nowrap"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white">
                  <GoogleMark />
                </span>
                <span>{signingIn ? t.landing.signingIn : t.landing.heroPrimaryCta}</span>
              </motion.button>

              <motion.a
                href="#features"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200/90 bg-white/75 px-5 py-3.5 text-sm font-medium text-slate-700 backdrop-blur-md transition-colors hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 whitespace-nowrap"
              >
                <span>{t.landing.heroSecondaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </motion.a>

              <PWAInstallButton className="py-3.5 rounded-2xl" />
            </div>
          </motion.div>

          {/* Hero Visual + Clean Animated Preview Cards */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="relative lg:col-span-6"
          >
            <div className="glass-panel relative overflow-hidden rounded-[2rem] p-2.5">
              {!heroImgError ? (
                <img
                  src={HERO_IMAGE}
                  alt="Minimalist sunlit university student desk with laptop and open notebook"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="h-full min-h-[290px] w-full rounded-[1.5rem] object-cover aspect-[4/3] sm:min-h-[370px]"
                />
              ) : (
                <div className="flex min-h-[290px] w-full flex-col items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-indigo-500/15 via-sky-500/10 to-slate-200/60 p-8 text-center sm:min-h-[370px] dark:from-indigo-500/20 dark:via-sky-500/15 dark:to-slate-900">
                  <PathshalaLogo className="h-14 w-14" />
                  <p className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {t.appName}
                  </p>
                </div>
              )}

              {/* Subtle bottom scrim for crisp floating previews */}
              <div className="pointer-events-none absolute inset-2.5 rounded-[1.5rem] bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

              {/* Animated preview strip inside frame */}
              <div className="relative sm:absolute sm:inset-x-5 sm:bottom-5 mt-3 sm:mt-0 grid grid-cols-3 gap-2.5">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.2 }}
                  className="rounded-2xl border border-slate-200/80 bg-white/90 p-3 backdrop-blur-md dark:border-white/15 dark:bg-slate-900/85"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-indigo-600 dark:text-teal-300">
                    <Timer className="h-3.5 w-3.5" />
                    <span className="truncate">{t.landing.previewLabelFocus}</span>
                  </div>
                  <p className="mt-1 text-lg font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
                    {sampleTimer}
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.28 }}
                  className="rounded-2xl border border-slate-200/80 bg-white/90 p-3 backdrop-blur-md dark:border-white/15 dark:bg-slate-900/85"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-300">
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span className="truncate">{t.landing.previewLabelCgpa}</span>
                  </div>
                  <p className="mt-1 text-lg font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
                    {sampleGpa}
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.36 }}
                  className="rounded-2xl border border-slate-200/80 bg-white/90 p-3 backdrop-blur-md dark:border-white/15 dark:bg-slate-900/85"
                >
                  <p className="truncate text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    {t.landing.previewLabelWeek}
                  </p>
                  <div className="mt-1.5 flex h-6 items-end gap-1">
                    {PREVIEW_BARS.map((height, i) => (
                      <motion.span
                        key={i}
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: height / 100 }}
                        transition={{ duration: 0.4, delay: 0.35 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                        style={{ originY: 1 }}
                        className="h-full flex-1 rounded-sm bg-gradient-to-t from-indigo-600 to-teal-400"
                      />
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Full-width highlights strip */}
        <section className="glass-panel rounded-3xl px-6 py-7 sm:px-8">
          <div className="grid gap-6 sm:grid-cols-3 sm:divide-x sm:divide-slate-200/80 dark:sm:divide-white/10">
            {t.landing.highlights.map((item, idx) => (
              <div key={item.value} className={idx > 0 ? 'sm:pl-8' : ''}>
                <p className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  {item.value}
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-16 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="text-balance text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {t.landing.featureHeading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {t.landing.featureSubheading}
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {t.landing.features.map((feature, index) => {
              const Icon = featureIcons[index] ?? CalendarDays;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.3, delay: index * 0.06 }}
                  whileHover={{ y: -3 }}
                  className="glass-panel rounded-3xl p-6 transition-shadow"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:bg-indigo-400/15 dark:text-teal-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {feature.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Workflow architectural showcase */}
        <section id="workflow" className="pb-16 sm:pb-20">
          <div className="glass-panel relative overflow-hidden rounded-[2rem]">
            <div className="relative h-72 sm:h-96">
              {!libraryImgError ? (
                <img
                  src={LIBRARY_IMAGE}
                  alt="Modern sunlit university library study hall"
                  referrerPolicy="no-referrer"
                  onError={() => setLibraryImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-slate-800 via-indigo-950 to-slate-900" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
                <h2 className="max-w-2xl text-balance text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {t.landing.workspaceTitle}
                </h2>
                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
                  {t.landing.workspaceDesc}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Privacy strip */}
        <section
          id="privacy"
          className="glass-panel mb-14 flex flex-col items-start justify-between gap-6 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-300">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                {t.landing.privacyTitle}
              </h3>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {t.landing.privacyDesc}
              </p>
            </div>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => void signInWithGoogle()}
            disabled={signingIn}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            <GoogleMark />
            <span>{signingIn ? t.landing.signingIn : t.landing.signInCta}</span>
          </motion.button>
        </section>
      </main>

      {/* Quiet footer with theme and language toggles */}
      <footer className="border-t border-slate-200/70 bg-white/50 py-7 dark:border-white/10 dark:bg-black/20">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t.landing.footerCopy}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void setLanguage(language === 'en' ? 'bn' : 'en')}
              className="rounded-xl border border-slate-200 bg-white/75 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              {language === 'en' ? 'বাংলা' : 'English'}
            </button>
            <button
              type="button"
              onClick={() => void setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? t.profile.lightMode : t.profile.darkMode}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/75 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{theme === 'dark' ? t.profile.lightMode : t.profile.darkMode}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
