import { motion } from 'framer-motion';
import type { LanguageCode } from '../../types/models';
import { AnimatedCounter } from './AnimatedCounter';

interface ProgressRingProps {
  completed: number;
  total: number;
  language: LanguageCode;
  label: string;
  size?: number;
  strokeWidth?: number;
}

export function ProgressRing({
  completed,
  total,
  language,
  label,
  size = 132,
  strokeWidth = 10,
}: ProgressRingProps) {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - percentage / 100);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-label={`${percentage}% ${label}`}
        role="img"
      >
        <defs>
          <linearGradient id="pathshala-ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="55%" stopColor="#1E4E8C" />
            <stop offset="100%" stopColor="#0EA5B7" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200/80 dark:text-white/10"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#pathshala-ring-gradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: targetOffset }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          <AnimatedCounter value={percentage} language={language} suffix="%" />
        </span>
        <span className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {label}
        </span>
      </div>
    </div>
  );
}
