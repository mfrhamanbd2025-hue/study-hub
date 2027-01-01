import type { Timestamp } from 'firebase/firestore';

export type ThemeMode = 'light' | 'dark';
export type LanguageCode = 'en' | 'bn';
export type PageRoute =
  | 'dashboard'
  | 'tasks'
  | 'routine'
  | 'calendar'
  | 'focus'
  | 'cgpa'
  | 'notes'
  | 'profile'
  | 'admin';
export type TaskPriority = 'low' | 'medium' | 'high';
export type AnnouncementPriority = 'normal' | 'important' | 'urgent';
export type DayOfWeek =
  | 'saturday'
  | 'sunday'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday';
export type ClassColor = 'slate' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky';

/** UI display guard only — real authorization is strictly enforced in firestore.rules. */
export const ADMIN_EMAIL = 'mf.rhaman.bd2025@gmail.com';

export const DAYS_OF_WEEK: readonly DayOfWeek[] = [
  'saturday',
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
];

export const TASK_PRIORITIES: readonly TaskPriority[] = ['high', 'medium', 'low'];

export const ANNOUNCEMENT_PRIORITIES: readonly AnnouncementPriority[] = [
  'normal',
  'important',
  'urgent',
];

export const CLASS_COLORS: readonly ClassColor[] = [
  'indigo',
  'sky',
  'emerald',
  'amber',
  'rose',
  'slate',
];

export const GRADE_SCALE_PRESETS: readonly { label: string; point: number }[] = [
  { label: 'A+', point: 4.0 },
  { label: 'A', point: 3.75 },
  { label: 'A-', point: 3.5 },
  { label: 'B+', point: 3.25 },
  { label: 'B', point: 3.0 },
  { label: 'B-', point: 2.75 },
  { label: 'C+', point: 2.5 },
  { label: 'C', point: 2.25 },
  { label: 'D', point: 2.0 },
  { label: 'F', point: 0.0 },
];

/** Mirrors firebase-blueprint.json constraints verbatim for validation synchronicity. */
export const BLUEPRINT_LIMITS = {
  id: { min: 1, max: 128, pattern: /^[a-zA-Z0-9_-]+$/ },
  displayName: { min: 1, max: 120 },
  email: { min: 3, max: 200 },
  photoURL: { max: 500 },
  university: { max: 120 },
  department: { max: 120 },
  semester: { max: 60 },
  announcementTitle: { min: 1, max: 160 },
  announcementBody: { min: 1, max: 2000 },
  taskTitle: { min: 1, max: 160 },
  taskDescription: { max: 1000 },
  taskCourse: { max: 80 },
  deadline: { max: 20, pattern: /^$|^\d{4}-\d{2}-\d{2}$/ },
  courseCode: { max: 24 },
  courseTitle: { min: 1, max: 120 },
  instructor: { max: 100 },
  room: { max: 60 },
  time: { length: 5, pattern: /^([01]\d|2[0-3]):[0-5]\d$/ },
  noteTitle: { min: 1, max: 160 },
  noteContent: { max: 8000 },
  noteSubject: { max: 80 },
  focusSubject: { max: 80 },
  focusMinutes: { min: 1, max: 180 },
  cgpaCode: { max: 24 },
  cgpaName: { min: 1, max: 120 },
  cgpaSemester: { max: 60 },
  cgpaCredits: { min: 0.5, max: 15 },
  cgpaGradePoint: { min: 0, max: 4 },
} as const;

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  university: string;
  department: string;
  semester: string;
  theme: ThemeMode;
  language: LanguageCode;
  lastActiveAt: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface AnnouncementItem {
  id: string;
  authorUid: string;
  authorName: string;
  title: string;
  body: string;
  priority: AnnouncementPriority;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface TaskItem {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  course: string;
  deadline: string;
  priority: TaskPriority;
  completed: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface ClassItem {
  id: string;
  ownerId: string;
  courseCode: string;
  courseTitle: string;
  instructor: string;
  room: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  color: ClassColor;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface NoteItem {
  id: string;
  ownerId: string;
  title: string;
  content: string;
  subject: string;
  pinned: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface FocusSessionItem {
  id: string;
  ownerId: string;
  durationMinutes: number;
  subject: string;
  date: string;
  createdAt: Timestamp | null;
}

export interface CgpaCourseItem {
  id: string;
  ownerId: string;
  code: string;
  name: string;
  semester: string;
  credits: number;
  gradePoint: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}
