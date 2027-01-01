import type { ClassColor, DayOfWeek, LanguageCode } from '../types/models';

const JS_DAY_TO_KEY: DayOfWeek[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

export function getTodayDayKey(): DayOfWeek {
  return JS_DAY_TO_KEY[new Date().getDay()];
}

export function getTodayISODate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTomorrowISODate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatTime12h(time24: string, lang: LanguageCode): string {
  const match = /^(\d{2}):(\d{2})$/.exec(time24);
  if (!match) return time24;
  let hours = Number(match[1]);
  const minutes = match[2];
  const isPM = hours >= 12;
  hours = hours % 12 || 12;
  const formatted = `${hours}:${minutes} ${isPM ? 'PM' : 'AM'}`;
  return lang === 'bn' ? toBanglaDigits(formatted) : formatted;
}

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBanglaDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)] ?? digit);
}

export function formatNumber(n: number, lang: LanguageCode): string {
  return lang === 'bn' ? toBanglaDigits(n) : String(n);
}

export function formatFullDate(lang: LanguageCode): string {
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());
}

export function formatISODateShort(isoDate: string, lang: LanguageCode): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatTimestampRelative(
  ms: number | null,
  lang: LanguageCode
): string {
  if (!ms) return '';
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ms));
}

export function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function getGreetingKey(): 'morning' | 'afternoon' | 'evening' | 'night' {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

export const CLASS_COLOR_STYLES: Record<
  ClassColor,
  { dot: string; softBg: string; text: string; swatch: string }
> = {
  indigo: {
    dot: 'bg-indigo-500',
    softBg: 'bg-indigo-500/10 dark:bg-indigo-400/15',
    text: 'text-indigo-700 dark:text-indigo-300',
    swatch: 'bg-indigo-500',
  },
  sky: {
    dot: 'bg-sky-500',
    softBg: 'bg-sky-500/10 dark:bg-sky-400/15',
    text: 'text-sky-700 dark:text-sky-300',
    swatch: 'bg-sky-500',
  },
  emerald: {
    dot: 'bg-emerald-500',
    softBg: 'bg-emerald-500/10 dark:bg-emerald-400/15',
    text: 'text-emerald-700 dark:text-emerald-300',
    swatch: 'bg-emerald-500',
  },
  amber: {
    dot: 'bg-amber-500',
    softBg: 'bg-amber-500/10 dark:bg-amber-400/15',
    text: 'text-amber-700 dark:text-amber-300',
    swatch: 'bg-amber-500',
  },
  rose: {
    dot: 'bg-rose-500',
    softBg: 'bg-rose-500/10 dark:bg-rose-400/15',
    text: 'text-rose-700 dark:text-rose-300',
    swatch: 'bg-rose-500',
  },
  slate: {
    dot: 'bg-slate-500',
    softBg: 'bg-slate-500/10 dark:bg-slate-400/15',
    text: 'text-slate-700 dark:text-slate-300',
    swatch: 'bg-slate-500',
  },
};
