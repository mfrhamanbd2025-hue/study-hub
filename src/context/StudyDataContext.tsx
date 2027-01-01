import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { clampString, getTodayDayKey, getTodayISODate, getTomorrowISODate } from '../lib/utils';
import {
  BLUEPRINT_LIMITS,
  type AnnouncementItem,
  type AnnouncementPriority,
  type CgpaCourseItem,
  type ClassColor,
  type ClassItem,
  type DayOfWeek,
  type FocusSessionItem,
  type NoteItem,
  type TaskItem,
  type TaskPriority,
} from '../types/models';
import { useAuth } from './AuthContext';

export interface TaskInput {
  title: string;
  description: string;
  course: string;
  deadline: string;
  priority: TaskPriority;
}

export interface ClassInput {
  courseCode: string;
  courseTitle: string;
  instructor: string;
  room: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  color: ClassColor;
}

export interface NoteInput {
  title: string;
  content: string;
  subject: string;
  pinned?: boolean;
}

export interface AnnouncementInput {
  title: string;
  body: string;
  priority: AnnouncementPriority;
}

export interface FocusSessionInput {
  durationMinutes: number;
  subject: string;
  date: string;
}

export interface CgpaCourseInput {
  code: string;
  name: string;
  semester: string;
  credits: number;
  gradePoint: number;
}

interface StudyDataContextValue {
  tasks: TaskItem[];
  classes: ClassItem[];
  notes: NoteItem[];
  focusSessions: FocusSessionItem[];
  cgpaCourses: CgpaCourseItem[];
  announcements: AnnouncementItem[];
  loading: boolean;
  error: string | null;
  retrySync: () => void;
  addTask: (input: TaskInput) => Promise<void>;
  updateTask: (id: string, input: TaskInput & { completed: boolean }) => Promise<void>;
  toggleTask: (id: string, completed: boolean) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  addClass: (input: ClassInput) => Promise<void>;
  updateClass: (id: string, input: ClassInput) => Promise<void>;
  deleteClass: (id: string) => Promise<void>;
  addNote: (input: NoteInput) => Promise<void>;
  updateNote: (id: string, input: NoteInput & { pinned: boolean }) => Promise<void>;
  togglePinNote: (id: string, pinned: boolean) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  addFocusSession: (input: FocusSessionInput) => Promise<void>;
  deleteFocusSession: (id: string) => Promise<void>;
  addCgpaCourse: (input: CgpaCourseInput) => Promise<void>;
  updateCgpaCourse: (id: string, input: CgpaCourseInput) => Promise<void>;
  deleteCgpaCourse: (id: string) => Promise<void>;
  addAnnouncement: (input: AnnouncementInput) => Promise<void>;
  updateAnnouncement: (id: string, input: AnnouncementInput) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  seedStarterSemester: () => Promise<void>;
}

const StudyDataContext = createContext<StudyDataContextValue | null>(null);

const PRIORITY_RANK: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function StudyDataProvider({ children }: { children: ReactNode }) {
  const { user, profile, authReady, profileReady } = useAuth();
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [focusSessions, setFocusSessions] = useState<FocusSessionItem[]>([]);
  const [cgpaCourses, setCgpaCourses] = useState<CgpaCourseItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [tasksLoaded, setTasksLoaded] = useState(false);
  const [classesLoaded, setClassesLoaded] = useState(false);
  const [notesLoaded, setNotesLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncEpoch, setSyncEpoch] = useState(0);

  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !uid || !profileReady) {
      if (!uid) {
        setTasks([]);
        setClasses([]);
        setNotes([]);
        setFocusSessions([]);
        setCgpaCourses([]);
        setAnnouncements([]);
        setTasksLoaded(false);
        setClassesLoaded(false);
        setNotesLoaded(false);
        setError(null);
      }
      return;
    }

    setError(null);
    setTasksLoaded(false);
    setClassesLoaded(false);
    setNotesLoaded(false);

    const tasksPath = `users/${uid}/tasks`;
    const classesPath = `users/${uid}/classes`;
    const notesPath = `users/${uid}/notes`;

    const tasksQuery = query(
      collection(db, 'users', uid, 'tasks'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const classesQuery = query(
      collection(db, 'users', uid, 'classes'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const notesQuery = query(
      collection(db, 'users', uid, 'notes'),
      where('ownerId', '==', uid),
      limit(100)
    );

    const unsubTasks = onSnapshot(
      tasksQuery,
      (snapshot) => {
        const items: TaskItem[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<TaskItem, 'id'>),
        }));
        items.sort((a, b) => {
          if (a.completed !== b.completed) return a.completed ? 1 : -1;
          if (a.deadline && b.deadline && a.deadline !== b.deadline) {
            return a.deadline.localeCompare(b.deadline);
          }
          if (a.deadline && !b.deadline) return -1;
          if (!a.deadline && b.deadline) return 1;
          return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        });
        setTasks(items);
        setTasksLoaded(true);
      },
      (err) => {
        setError(err.message);
        setTasksLoaded(true);
        handleFirestoreError(err, OperationType.LIST, tasksPath);
      }
    );

    const unsubClasses = onSnapshot(
      classesQuery,
      (snapshot) => {
        const items: ClassItem[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ClassItem, 'id'>),
        }));
        items.sort((a, b) => a.startTime.localeCompare(b.startTime));
        setClasses(items);
        setClassesLoaded(true);
      },
      (err) => {
        setError(err.message);
        setClassesLoaded(true);
        handleFirestoreError(err, OperationType.LIST, classesPath);
      }
    );

    const unsubNotes = onSnapshot(
      notesQuery,
      (snapshot) => {
        const items: NoteItem[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<NoteItem, 'id'>),
        }));
        items.sort((a, b) => {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          const aTime = a.updatedAt?.toMillis?.() ?? 0;
          const bTime = b.updatedAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
        setNotes(items);
        setNotesLoaded(true);
      },
      (err) => {
        setError(err.message);
        setNotesLoaded(true);
        handleFirestoreError(err, OperationType.LIST, notesPath);
      }
    );

    const announcementsPath = 'announcements';
    const announcementsQuery = query(
      collection(db, announcementsPath),
      where('priority', 'in', ['normal', 'important', 'urgent']),
      limit(30)
    );

    const unsubAnnouncements = onSnapshot(
      announcementsQuery,
      (snapshot) => {
        const items: AnnouncementItem[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AnnouncementItem, 'id'>),
        }));
        const rank: Record<AnnouncementPriority, number> = {
          urgent: 0,
          important: 1,
          normal: 2,
        };
        items.sort((a, b) => {
          if (rank[a.priority] !== rank[b.priority]) {
            return rank[a.priority] - rank[b.priority];
          }
          const aTime = a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
        setAnnouncements(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, announcementsPath);
      }
    );

    const focusPath = `users/${uid}/focusSessions`;
    const focusQuery = query(
      collection(db, 'users', uid, 'focusSessions'),
      where('ownerId', '==', uid),
      limit(150)
    );

    const unsubFocus = onSnapshot(
      focusQuery,
      (snapshot) => {
        const items: FocusSessionItem[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<FocusSessionItem, 'id'>),
        }));
        items.sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
        setFocusSessions(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, focusPath);
      }
    );

    const cgpaPath = `users/${uid}/cgpaCourses`;
    const cgpaQuery = query(
      collection(db, 'users', uid, 'cgpaCourses'),
      where('ownerId', '==', uid),
      limit(150)
    );

    const unsubCgpa = onSnapshot(
      cgpaQuery,
      (snapshot) => {
        const items: CgpaCourseItem[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CgpaCourseItem, 'id'>),
        }));
        items.sort((a, b) => {
          const semCmp = (a.semester || '').localeCompare(b.semester || '');
          if (semCmp !== 0) return semCmp;
          return a.name.localeCompare(b.name);
        });
        setCgpaCourses(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, cgpaPath);
      }
    );

    return () => {
      unsubTasks();
      unsubClasses();
      unsubNotes();
      unsubAnnouncements();
      unsubFocus();
      unsubCgpa();
    };
  }, [authReady, uid, profileReady, syncEpoch]);

  const retrySync = useCallback(() => {
    setSyncEpoch((n) => n + 1);
  }, []);

  const addTask = useCallback(
    async (input: TaskInput) => {
      if (!uid) return;
      const path = `users/${uid}/tasks`;
      try {
        await addDoc(collection(db, 'users', uid, 'tasks'), {
          ownerId: uid,
          title: clampString(input.title, BLUEPRINT_LIMITS.taskTitle.max),
          description: clampString(input.description, BLUEPRINT_LIMITS.taskDescription.max),
          course: clampString(input.course, BLUEPRINT_LIMITS.taskCourse.max),
          deadline: BLUEPRINT_LIMITS.deadline.pattern.test(input.deadline)
            ? input.deadline
            : '',
          priority: input.priority,
          completed: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [uid]
  );

  const updateTask = useCallback(
    async (id: string, input: TaskInput & { completed: boolean }) => {
      if (!uid) return;
      const path = `users/${uid}/tasks/${id}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'tasks', id), {
          title: clampString(input.title, BLUEPRINT_LIMITS.taskTitle.max),
          description: clampString(input.description, BLUEPRINT_LIMITS.taskDescription.max),
          course: clampString(input.course, BLUEPRINT_LIMITS.taskCourse.max),
          deadline: BLUEPRINT_LIMITS.deadline.pattern.test(input.deadline)
            ? input.deadline
            : '',
          priority: input.priority,
          completed: input.completed,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [uid]
  );

  const toggleTask = useCallback(
    async (id: string, completed: boolean) => {
      if (!uid) return;
      const path = `users/${uid}/tasks/${id}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'tasks', id), {
          completed,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [uid]
  );

  const deleteTask = useCallback(
    async (id: string) => {
      if (!uid) return;
      const path = `users/${uid}/tasks/${id}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'tasks', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [uid]
  );

  const addClass = useCallback(
    async (input: ClassInput) => {
      if (!uid) return;
      const path = `users/${uid}/classes`;
      try {
        await addDoc(collection(db, 'users', uid, 'classes'), {
          ownerId: uid,
          courseCode: clampString(input.courseCode, BLUEPRINT_LIMITS.courseCode.max),
          courseTitle: clampString(input.courseTitle, BLUEPRINT_LIMITS.courseTitle.max),
          instructor: clampString(input.instructor, BLUEPRINT_LIMITS.instructor.max),
          room: clampString(input.room, BLUEPRINT_LIMITS.room.max),
          dayOfWeek: input.dayOfWeek,
          startTime: input.startTime,
          endTime: input.endTime,
          color: input.color,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [uid]
  );

  const updateClass = useCallback(
    async (id: string, input: ClassInput) => {
      if (!uid) return;
      const path = `users/${uid}/classes/${id}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'classes', id), {
          courseCode: clampString(input.courseCode, BLUEPRINT_LIMITS.courseCode.max),
          courseTitle: clampString(input.courseTitle, BLUEPRINT_LIMITS.courseTitle.max),
          instructor: clampString(input.instructor, BLUEPRINT_LIMITS.instructor.max),
          room: clampString(input.room, BLUEPRINT_LIMITS.room.max),
          dayOfWeek: input.dayOfWeek,
          startTime: input.startTime,
          endTime: input.endTime,
          color: input.color,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [uid]
  );

  const deleteClass = useCallback(
    async (id: string) => {
      if (!uid) return;
      const path = `users/${uid}/classes/${id}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'classes', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [uid]
  );

  const addNote = useCallback(
    async (input: NoteInput) => {
      if (!uid) return;
      const path = `users/${uid}/notes`;
      try {
        await addDoc(collection(db, 'users', uid, 'notes'), {
          ownerId: uid,
          title: clampString(input.title, BLUEPRINT_LIMITS.noteTitle.max),
          content: clampString(input.content, BLUEPRINT_LIMITS.noteContent.max),
          subject: clampString(input.subject, BLUEPRINT_LIMITS.noteSubject.max),
          pinned: Boolean(input.pinned),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [uid]
  );

  const updateNote = useCallback(
    async (id: string, input: NoteInput & { pinned: boolean }) => {
      if (!uid) return;
      const path = `users/${uid}/notes/${id}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'notes', id), {
          title: clampString(input.title, BLUEPRINT_LIMITS.noteTitle.max),
          content: clampString(input.content, BLUEPRINT_LIMITS.noteContent.max),
          subject: clampString(input.subject, BLUEPRINT_LIMITS.noteSubject.max),
          pinned: input.pinned,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [uid]
  );

  const togglePinNote = useCallback(
    async (id: string, pinned: boolean) => {
      if (!uid) return;
      const path = `users/${uid}/notes/${id}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'notes', id), {
          pinned,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [uid]
  );

  const deleteNote = useCallback(
    async (id: string) => {
      if (!uid) return;
      const path = `users/${uid}/notes/${id}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'notes', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [uid]
  );

  /** Explicit user-initiated starter sample (<= 7 docs total, never runs automatically). */
  const seedStarterSemester = useCallback(async () => {
    if (!uid) return;
    const batch = writeBatch(db);
    const todayKey = getTodayDayKey();
    const todayDate = getTodayISODate();
    const tomorrowDate = getTomorrowISODate();

    const taskRef1 = doc(collection(db, 'users', uid, 'tasks'));
    batch.set(taskRef1, {
      ownerId: uid,
      title: 'Review Data Structures lecture slides',
      description: 'Focus on balanced binary search trees and traversal complexity.',
      course: 'CSE 203',
      deadline: todayDate,
      priority: 'high',
      completed: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const taskRef2 = doc(collection(db, 'users', uid, 'tasks'));
    batch.set(taskRef2, {
      ownerId: uid,
      title: 'Complete Linear Algebra problem set',
      description: 'Exercises 1 through 8 from Chapter 4 (eigenvalues).',
      course: 'MATH 201',
      deadline: tomorrowDate,
      priority: 'medium',
      completed: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const taskRef3 = doc(collection(db, 'users', uid, 'tasks'));
    batch.set(taskRef3, {
      ownerId: uid,
      title: 'Outline Technical Writing proposal',
      description: 'Draft problem statement and two cited references.',
      course: 'ENG 114',
      deadline: tomorrowDate,
      priority: 'low',
      completed: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const classRef1 = doc(collection(db, 'users', uid, 'classes'));
    batch.set(classRef1, {
      ownerId: uid,
      courseCode: 'CSE 203',
      courseTitle: 'Data Structures',
      instructor: 'Dr. Rahman',
      room: 'Room 402',
      dayOfWeek: todayKey,
      startTime: '09:30',
      endTime: '11:00',
      color: 'indigo',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const classRef2 = doc(collection(db, 'users', uid, 'classes'));
    batch.set(classRef2, {
      ownerId: uid,
      courseCode: 'MATH 201',
      courseTitle: 'Linear Algebra',
      instructor: 'Prof. Karim',
      room: 'Hall B',
      dayOfWeek: todayKey,
      startTime: '11:30',
      endTime: '13:00',
      color: 'sky',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const noteRef1 = doc(collection(db, 'users', uid, 'notes'));
    batch.set(noteRef1, {
      ownerId: uid,
      title: 'Tree Traversal Cheat Sheet',
      content:
        'Inorder (Left, Root, Right): yields sorted order for BSTs.\nPreorder (Root, Left, Right): ideal for cloning or serializing trees.\nPostorder (Left, Right, Root): useful for deleting nodes or evaluating expressions.\n\nTime complexity: O(n) for every node visited once.',
      subject: 'CSE 203',
      pinned: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
    }
  }, [uid]);

  const addAnnouncement = useCallback(
    async (input: AnnouncementInput) => {
      if (!uid) return;
      const path = 'announcements';
      const authorName =
        clampString(
          profile?.displayName || user?.displayName || 'Admin',
          BLUEPRINT_LIMITS.displayName.max
        ) || 'Admin';
      try {
        await addDoc(collection(db, path), {
          authorUid: uid,
          authorName,
          title: clampString(input.title, BLUEPRINT_LIMITS.announcementTitle.max),
          body: clampString(input.body, BLUEPRINT_LIMITS.announcementBody.max),
          priority: input.priority,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [uid, profile?.displayName, user?.displayName]
  );

  const updateAnnouncement = useCallback(
    async (id: string, input: AnnouncementInput) => {
      if (!uid) return;
      const path = `announcements/${id}`;
      const authorName =
        clampString(
          profile?.displayName || user?.displayName || 'Admin',
          BLUEPRINT_LIMITS.displayName.max
        ) || 'Admin';
      try {
        await updateDoc(doc(db, 'announcements', id), {
          authorName,
          title: clampString(input.title, BLUEPRINT_LIMITS.announcementTitle.max),
          body: clampString(input.body, BLUEPRINT_LIMITS.announcementBody.max),
          priority: input.priority,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [uid, profile?.displayName, user?.displayName]
  );

  const deleteAnnouncement = useCallback(
    async (id: string) => {
      if (!uid) return;
      const path = `announcements/${id}`;
      try {
        await deleteDoc(doc(db, 'announcements', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [uid]
  );

  const addFocusSession = useCallback(
    async (input: FocusSessionInput) => {
      if (!uid) return;
      const path = `users/${uid}/focusSessions`;
      const minutes = Math.max(
        BLUEPRINT_LIMITS.focusMinutes.min,
        Math.min(BLUEPRINT_LIMITS.focusMinutes.max, Math.round(input.durationMinutes))
      );
      try {
        await addDoc(collection(db, 'users', uid, 'focusSessions'), {
          ownerId: uid,
          durationMinutes: minutes,
          subject: clampString(input.subject, BLUEPRINT_LIMITS.focusSubject.max),
          date: input.date,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [uid]
  );

  const deleteFocusSession = useCallback(
    async (id: string) => {
      if (!uid) return;
      const path = `users/${uid}/focusSessions/${id}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'focusSessions', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [uid]
  );

  const addCgpaCourse = useCallback(
    async (input: CgpaCourseInput) => {
      if (!uid) return;
      const path = `users/${uid}/cgpaCourses`;
      const credits = Math.max(
        BLUEPRINT_LIMITS.cgpaCredits.min,
        Math.min(BLUEPRINT_LIMITS.cgpaCredits.max, Number(input.credits))
      );
      const gradePoint = Math.max(
        BLUEPRINT_LIMITS.cgpaGradePoint.min,
        Math.min(BLUEPRINT_LIMITS.cgpaGradePoint.max, Number(input.gradePoint))
      );
      try {
        await addDoc(collection(db, 'users', uid, 'cgpaCourses'), {
          ownerId: uid,
          code: clampString(input.code, BLUEPRINT_LIMITS.cgpaCode.max),
          name: clampString(input.name, BLUEPRINT_LIMITS.cgpaName.max),
          semester: clampString(input.semester, BLUEPRINT_LIMITS.cgpaSemester.max),
          credits,
          gradePoint,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [uid]
  );

  const updateCgpaCourse = useCallback(
    async (id: string, input: CgpaCourseInput) => {
      if (!uid) return;
      const path = `users/${uid}/cgpaCourses/${id}`;
      const credits = Math.max(
        BLUEPRINT_LIMITS.cgpaCredits.min,
        Math.min(BLUEPRINT_LIMITS.cgpaCredits.max, Number(input.credits))
      );
      const gradePoint = Math.max(
        BLUEPRINT_LIMITS.cgpaGradePoint.min,
        Math.min(BLUEPRINT_LIMITS.cgpaGradePoint.max, Number(input.gradePoint))
      );
      try {
        await updateDoc(doc(db, 'users', uid, 'cgpaCourses', id), {
          code: clampString(input.code, BLUEPRINT_LIMITS.cgpaCode.max),
          name: clampString(input.name, BLUEPRINT_LIMITS.cgpaName.max),
          semester: clampString(input.semester, BLUEPRINT_LIMITS.cgpaSemester.max),
          credits,
          gradePoint,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [uid]
  );

  const deleteCgpaCourse = useCallback(
    async (id: string) => {
      if (!uid) return;
      const path = `users/${uid}/cgpaCourses/${id}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'cgpaCourses', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [uid]
  );

  const loading = Boolean(uid) && (!profileReady || !tasksLoaded || !classesLoaded || !notesLoaded);

  const value = useMemo<StudyDataContextValue>(
    () => ({
      tasks,
      classes,
      notes,
      focusSessions,
      cgpaCourses,
      announcements,
      loading,
      error,
      retrySync,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      addClass,
      updateClass,
      deleteClass,
      addNote,
      updateNote,
      togglePinNote,
      deleteNote,
      addFocusSession,
      deleteFocusSession,
      addCgpaCourse,
      updateCgpaCourse,
      deleteCgpaCourse,
      addAnnouncement,
      updateAnnouncement,
      deleteAnnouncement,
      seedStarterSemester,
    }),
    [
      tasks,
      classes,
      notes,
      focusSessions,
      cgpaCourses,
      announcements,
      loading,
      error,
      retrySync,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      addClass,
      updateClass,
      deleteClass,
      addNote,
      updateNote,
      togglePinNote,
      deleteNote,
      addFocusSession,
      deleteFocusSession,
      addCgpaCourse,
      updateCgpaCourse,
      deleteCgpaCourse,
      addAnnouncement,
      updateAnnouncement,
      deleteAnnouncement,
      seedStarterSemester,
    ]
  );

  return (
    <StudyDataContext.Provider value={value}>{children}</StudyDataContext.Provider>
  );
}

export function useStudyData(): StudyDataContextValue {
  const ctx = useContext(StudyDataContext);
  if (!ctx) throw new Error('useStudyData must be used within StudyDataProvider');
  return ctx;
}
