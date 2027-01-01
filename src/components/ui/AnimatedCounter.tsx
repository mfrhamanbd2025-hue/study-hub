import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { formatNumber } from '../../lib/utils';
import type { LanguageCode } from '../../types/models';

interface AnimatedCounterProps {
  value: number;
  language: LanguageCode;
  suffix?: string;
  className?: string;
}

export function AnimatedCounter({
  value,
  language,
  suffix = '',
  className = '',
}: AnimatedCounterProps) {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    const startValue = display;
    const delta = value - startValue;
    if (delta === 0) return;

    const duration = 360;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(startValue + delta * eased));
      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, prefersReduced]);

  return (
    <span className={`tabular-nums ${className}`}>
      {formatNumber(display, language)}
      {suffix}
    </span>
  );
}
