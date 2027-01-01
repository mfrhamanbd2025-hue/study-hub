import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { WifiOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function OfflineIndicator() {
  const { t } = useAuth();
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 18 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-2xl border border-amber-300/70 bg-amber-50/95 px-3.5 py-2 text-xs font-medium text-amber-900 shadow-lg backdrop-blur-md lg:bottom-5 dark:border-amber-400/30 dark:bg-amber-950/90 dark:text-amber-200"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" />
          <span>{t.pwa.offline}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
