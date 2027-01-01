import { motion } from 'framer-motion';

interface CheckmarkProps {
  checked: boolean;
  onToggle: () => void;
  label: string;
}

export function Checkmark({ checked, onToggle, label }: CheckmarkProps) {
  return (
    <motion.button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      whileTap={{ scale: 0.86 }}
      whileHover={{ scale: 1.06 }}
      transition={{ duration: 0.16 }}
      aria-label={label}
      aria-pressed={checked}
      className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 ${
        checked
          ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500'
          : 'border-slate-300 bg-white/80 hover:border-indigo-500 dark:border-slate-600 dark:bg-slate-900/60 dark:hover:border-indigo-400'
      }`}
    >
      <svg
        viewBox="0 0 20 20"
        fill="none"
        className="h-3.5 w-3.5"
        aria-hidden="true"
      >
        <motion.path
          d="M4.5 10.5L8.2 14.2L15.5 6.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{
            pathLength: checked ? 1 : 0,
            opacity: checked ? 1 : 0,
          }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
    </motion.button>
  );
}
