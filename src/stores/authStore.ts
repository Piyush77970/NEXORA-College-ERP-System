// Auth store using Zustand for NEXORA
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '@/lib/firebase';
import { useAccountsStore } from '@/stores/accountsStore';
import type { User, UserRole } from '@/types';

export interface SignedOutSummary {
  displayName: string;
  institutionalId: string;
  email: string;
  signedOutAt: string;
}

const STUDENT_DEMO: User = {
  id: 'CS-2024-0418',
  uid: 'demo-student-1',
  email: 'aarav@nexora.edu',
  displayName: 'Aarav Sharma',
  photoURL: undefined,
  role: 'student',
  isOnboarded: true,
  termsAccepted: true,
  termsVersion: '1.0',
  createdAt: '2024-08-01T00:00:00Z',
  updatedAt: '2026-11-28T00:00:00Z',
};

const FACULTY_DEMO: User = {
  id: 'FAC-2021-0109',
  uid: 'demo-faculty-1',
  email: 'faculty@nexora.edu',
  displayName: 'Prof. Ananya Iyer',
  photoURL: undefined,
  role: 'faculty',
  isOnboarded: true,
  termsAccepted: true,
  termsVersion: '1.0',
  createdAt: '2024-07-01T00:00:00Z',
  updatedAt: '2026-11-28T00:00:00Z',
};

const ADMIN_DEMO: User = {
  id: 'ADM-2020-0012',
  uid: 'demo-admin-1',
  email: 'admin@nexora.edu',
  displayName: 'Rajesh Kumar',
  photoURL: undefined,
  role: 'admin',
  isOnboarded: true,
  termsAccepted: true,
  termsVersion: '1.0',
  createdAt: '2024-06-01T00:00:00Z',
  updatedAt: '2026-11-28T00:00:00Z',
};

const PARENT_DEMO: User = {
  id: 'PAR-2024-0418',
  uid: 'demo-parent-1',
  email: 'parent@nexora.edu',
  displayName: 'Vikram Sharma',
  photoURL: undefined,
  role: 'parent',
  isOnboarded: true,
  termsAccepted: true,
  termsVersion: '1.0',
  createdAt: '2024-08-01T00:00:00Z',
  updatedAt: '2026-11-28T00:00:00Z',
};

interface AuthState {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  isFirebaseReady: boolean;
  lastSignedOutUser: SignedOutSummary | null;

  // Actions
  login: (identifier: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<SignedOutSummary | null>;
  resetPassword: (email: string) => Promise<void>;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  switchDemoPortal: (role: 'student' | 'faculty' | 'admin' | 'parent') => boolean;
  initAuth: () => () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      firebaseUser: null,
      isLoading: true,
      isAuthenticated: false,
      error: null,
      isFirebaseReady: isFirebaseConfigured,
      lastSignedOutUser: null,

      login: async (identifier: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          if (isFirebaseConfigured && auth) {
            const credential = await signInWithEmailAndPassword(auth, identifier, password);
            const user = await mapFirebaseUser(credential.user);
            set({ user, firebaseUser: credential.user, isAuthenticated: true, isLoading: false });
          } else {
            // Authenticate against provisioned institutional accounts (supports Login ID or Email)
            await new Promise((resolve) => setTimeout(resolve, 450));
            const matchedAccount = await useAccountsStore
              .getState()
              .authenticateCredential(identifier, password);

            if (!matchedAccount) {
              throw new Error(
                'Invalid Login ID / email or password. Try aarav@nexora.edu (CS-2024-0418) / nexora123 or an Admin-created account.',
              );
            }

            const signedInUser: User = {
              id: matchedAccount.loginId,
              uid: matchedAccount.id,
              email: matchedAccount.email,
              displayName: matchedAccount.displayName,
              photoURL: undefined,
              role: matchedAccount.role,
              isOnboarded: matchedAccount.isOnboarded,
              termsAccepted: matchedAccount.termsAccepted,
              termsVersion: '1.0',
              createdAt: matchedAccount.createdAt,
              updatedAt: matchedAccount.updatedAt,
            };
            set({ user: signedInUser, isAuthenticated: true, isLoading: false });
          }
        } catch (error: any) {
          const message = getAuthErrorMessage(error.code || error.message);
          set({ error: message, isLoading: false });
          throw new Error(message);
        }
      },

      loginWithGoogle: async () => {
        set({ isLoading: true, error: null });
        try {
          if (!isFirebaseConfigured || !auth || !googleProvider) {
            set({ isLoading: false });
            throw new Error(
              'Campus SSO / Google Sign-In requires Firebase credentials in .env. Use your institutional Login ID or email to sign in.',
            );
          }
          const credential = await signInWithPopup(auth, googleProvider);
          const user = await mapFirebaseUser(credential.user);
          set({ user, firebaseUser: credential.user, isAuthenticated: true, isLoading: false });
        } catch (error: any) {
          const message =
            error.code === 'auth/popup-closed-by-user'
              ? 'Sign-in cancelled.'
              : getAuthErrorMessage(error.code || error.message);
          set({ error: message, isLoading: false });
          throw new Error(message);
        }
      },

      logout: async () => {
        const current = get().user;
        const summary: SignedOutSummary | null = current
          ? {
              displayName: current.displayName,
              institutionalId: current.id,
              email: current.email,
              signedOutAt: new Date().toISOString(),
            }
          : null;
        try {
          if (isFirebaseConfigured && auth) {
            await signOut(auth);
          }
        } catch (error: any) {
          console.error('Logout error:', error);
        } finally {
          set({
            user: null,
            firebaseUser: null,
            isAuthenticated: false,
            error: null,
            lastSignedOutUser: summary,
          });
        }
        return summary;
      },

      resetPassword: async (email: string) => {
        set({ isLoading: true, error: null });
        try {
          if (isFirebaseConfigured && auth) {
            await sendPasswordResetEmail(auth, email);
          } else {
            await new Promise((resolve) => setTimeout(resolve, 600));
          }
          set({ isLoading: false });
        } catch (error: any) {
          const message = getAuthErrorMessage(error.code || error.message);
          set({ error: message, isLoading: false });
          throw new Error(message);
        }
      },

      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      clearError: () => set({ error: null }),

      switchDemoPortal: (role) => {
        if (isFirebaseConfigured) return false;
        const map: Record<'student' | 'faculty' | 'admin' | 'parent', User> = {
          student: STUDENT_DEMO,
          faculty: FACULTY_DEMO,
          admin: ADMIN_DEMO,
          parent: PARENT_DEMO,
        };
        set({ user: map[role], isAuthenticated: true });
        return true;
      },

      initAuth: () => {
        if (isFirebaseConfigured && auth) {
          const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
              const user = await mapFirebaseUser(firebaseUser);
              set({ user, firebaseUser, isAuthenticated: true, isLoading: false });
            } else {
              const state = get();
              if (!state.user) {
                set({ user: null, firebaseUser: null, isAuthenticated: false, isLoading: false });
              } else {
                set({ isLoading: false });
              }
            }
          });
          return unsubscribe;
        } else {
          set({ isLoading: false });
          return () => {};
        }
      },
    }),
    {
      name: 'nexora-auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        lastSignedOutUser: state.lastSignedOutUser,
      }),
    },
  ),
);

async function mapFirebaseUser(firebaseUser: FirebaseUser): Promise<User> {
  return {
    id: firebaseUser.uid,
    uid: firebaseUser.uid,
    email: firebaseUser.email || '',
    displayName: firebaseUser.displayName || 'User',
    photoURL: firebaseUser.photoURL || undefined,
    role: 'student' as UserRole,
    isOnboarded: false,
    termsAccepted: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function getAuthErrorMessage(code: string): string {
  const messages: Record<string, string> = {
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/user-disabled': 'This account has been disabled. Contact your administrator.',
    'auth/user-not-found': 'No account found with this email. Contact your administrator.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/invalid-credential': 'Invalid email or password. Please try again.',
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
    'auth/network-request-failed': 'Network error. Please check your connection.',
    'auth/popup-closed-by-user': 'Sign-in cancelled.',
    'auth/operation-not-allowed': 'This sign-in method is not enabled.',
  };
  return messages[code] || code || 'An unexpected error occurred. Please try again.';
}
