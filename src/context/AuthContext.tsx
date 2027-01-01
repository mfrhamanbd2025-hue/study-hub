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
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { TRANSLATIONS, type Translations } from '../lib/i18n';
import { clampString } from '../lib/utils';
import {
  ADMIN_EMAIL,
  BLUEPRINT_LIMITS,
  type LanguageCode,
  type ThemeMode,
  type UserProfile,
} from '../types/models';

const THEME_STORAGE_KEY = 'studyhub_theme';
const LANG_STORAGE_KEY = 'studyhub_lang';

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

function getInitialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'bn') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  authReady: boolean;
  profileReady: boolean;
  signingIn: boolean;
  authError: string | null;
  theme: ThemeMode;
  language: LanguageCode;
  t: Translations;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  setTheme: (theme: ThemeMode) => Promise<void>;
  setLanguage: (lang: LanguageCode) => Promise<void>;
  updateAcademicProfile: (input: {
    displayName: string;
    university: string;
    department: string;
    semester: string;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileReady, setProfileReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const [language, setLanguageState] = useState<LanguageCode>(getInitialLanguage);

  const isAdmin = Boolean(
    user && user.emailVerified && user.email === ADMIN_EMAIL
  );

  // Keep DOM <html> class and lang synced with active theme/language
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage access errors
    }
  }, [language]);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setProfile(null);
        setProfileReady(true);
      } else {
        setProfileReady(false);
      }
    });
    return unsubscribe;
  }, []);

  // Ensure profile exists, record login lastActiveAt once per session, and subscribe in real time
  useEffect(() => {
    if (!authReady || !user) return;

    const currentUser = user;
    const uid = currentUser.uid;
    const profilePath = `users/${uid}`;
    const profileRef = doc(db, 'users', uid);
    let cancelled = false;

    async function ensureProfileDoc() {
      try {
        const snap = await getDoc(profileRef);
        if (cancelled) return;
        const fallbackName = currentUser.email?.split('@')[0] || 'Student';
        const safeName =
          clampString(
            currentUser.displayName || fallbackName,
            BLUEPRINT_LIMITS.displayName.max
          ) || 'Student';
        const safeEmail = clampString(
          currentUser.email || '',
          BLUEPRINT_LIMITS.email.max
        );
        const safePhoto = clampString(
          currentUser.photoURL || '',
          BLUEPRINT_LIMITS.photoURL.max
        );

        if (!snap.exists()) {
          await setDoc(profileRef, {
            uid,
            displayName: safeName,
            email: safeEmail,
            photoURL: safePhoto,
            university: '',
            department: '',
            semester: '',
            theme: getInitialTheme(),
            language: getInitialLanguage(),
            lastActiveAt: serverTimestamp(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          // Record basic profile activity once per session mount (never inside onSnapshot)
          const existing = snap.data() as Partial<UserProfile>;
          await updateDoc(profileRef, {
            displayName:
              clampString(existing.displayName || safeName, BLUEPRINT_LIMITS.displayName.max) ||
              safeName,
            photoURL: clampString(
              safePhoto || existing.photoURL || '',
              BLUEPRINT_LIMITS.photoURL.max
            ),
            lastActiveAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        if (!cancelled) {
          handleFirestoreError(error, OperationType.WRITE, profilePath);
        }
      }
    }

    void ensureProfileDoc();

    const unsubscribe = onSnapshot(
      profileRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data() as UserProfile;
          setProfile(data);
          if (data.theme === 'light' || data.theme === 'dark') {
            setThemeState(data.theme);
          }
          if (data.language === 'en' || data.language === 'bn') {
            setLanguageState(data.language);
          }
          setProfileReady(true);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, profilePath);
      }
    );

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [authReady, user]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      const activeT = TRANSLATIONS[language];
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(activeT.landing.authPopupClosed);
      } else {
        setAuthError(
          error instanceof Error ? error.message : activeT.common.errorGeneric
        );
      }
    } finally {
      setSigningIn(false);
    }
  }, [language]);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const setTheme = useCallback(
    async (nextTheme: ThemeMode) => {
      setThemeState(nextTheme);
      if (!user || !profileReady) return;
      const profilePath = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          theme: nextTheme,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, profilePath);
      }
    },
    [user, profileReady]
  );

  const setLanguage = useCallback(
    async (nextLang: LanguageCode) => {
      setLanguageState(nextLang);
      if (!user || !profileReady) return;
      const profilePath = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          language: nextLang,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, profilePath);
      }
    },
    [user, profileReady]
  );

  const updateAcademicProfile = useCallback(
    async (input: {
      displayName: string;
      university: string;
      department: string;
      semester: string;
    }) => {
      if (!user) return;
      const profilePath = `users/${user.uid}`;
      const safeName =
        clampString(input.displayName, BLUEPRINT_LIMITS.displayName.max) ||
        profile?.displayName ||
        'Student';
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          displayName: safeName,
          photoURL: clampString(
            profile?.photoURL || user.photoURL || '',
            BLUEPRINT_LIMITS.photoURL.max
          ),
          university: clampString(input.university, BLUEPRINT_LIMITS.university.max),
          department: clampString(input.department, BLUEPRINT_LIMITS.department.max),
          semester: clampString(input.semester, BLUEPRINT_LIMITS.semester.max),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, profilePath);
      }
    },
    [user, profile]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      isAdmin,
      authReady,
      profileReady,
      signingIn,
      authError,
      theme,
      language,
      t: TRANSLATIONS[language],
      clearAuthError,
      signInWithGoogle,
      signOut,
      setTheme,
      setLanguage,
      updateAcademicProfile,
    }),
    [
      user,
      profile,
      isAdmin,
      authReady,
      profileReady,
      signingIn,
      authError,
      theme,
      language,
      clearAuthError,
      signInWithGoogle,
      signOut,
      setTheme,
      setLanguage,
      updateAcademicProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
