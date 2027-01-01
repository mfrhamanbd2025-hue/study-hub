import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Share } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { ModalSheet } from './ModalSheet';

interface PWAInstallButtonProps {
  compact?: boolean;
  className?: string;
}

export function PWAInstallButton({ compact = false, className = '' }: PWAInstallButtonProps) {
  const { t } = useAuth();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={() => void install()}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200/80 bg-indigo-50/80 px-3.5 py-2 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-100 dark:border-indigo-400/25 dark:bg-indigo-400/15 dark:text-indigo-200 dark:hover:bg-indigo-400/25 whitespace-nowrap ${className}`}
      >
        <Download className="h-3.5 w-3.5 shrink-0" />
        <span>{compact ? t.pwa.installShort : t.pwa.install}</span>
      </motion.button>
    );
  }

  if (isIOS) {
    return (
      <>
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white/70 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 whitespace-nowrap ${className}`}
        >
          <Share className="h-3.5 w-3.5 shrink-0" />
          <span>{t.pwa.installIOS}</span>
        </motion.button>

        <ModalSheet
          open={showIOSGuide}
          onClose={() => setShowIOSGuide(false)}
          title={t.pwa.iosTitle}
          maxWidthClass="sm:max-w-sm"
        >
          <div className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>{t.pwa.iosStep1}</p>
            <p>{t.pwa.iosStep2}</p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-2 w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-500"
            >
              {t.common.close}
            </button>
          </div>
        </ModalSheet>
      </>
    );
  }

  return null;
}
