// Institutional Login Credentials & Accounts Store for NEXORA
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserRole } from '@/types';

export type ProvisionableRole = 'student' | 'faculty' | 'parent' | 'admin';

export interface ProvisionedAccount {
  id: string;
  loginId: string;
  email: string;
  displayName: string;
  role: ProvisionableRole;
  department?: string;
  linkedStudentId?: string;
  salt: string;
  passwordHash: string;
  status: 'active' | 'disabled';
  isOnboarded: boolean;
  termsAccepted: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAccountInput {
  loginId: string;
  email: string;
  displayName: string;
  role: ProvisionableRole;
  password: string;
  department?: string;
  linkedStudentId?: string;
  isOnboarded?: boolean;
  createdBy?: string;
}

/**
 * Deterministic salted digest using Web Crypto SHA-256 when in a secure context,
 * with a pure-JS FNV-1a/mix fallback so non-HTTPS LAN origins (e.g. 10.x.x.x:5173)
 * still never store plaintext passwords in localStorage.
 */
export async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback salted multi-round digest for non-secure HTTP LAN testing
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let round = 0; round < 32; round++) {
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i) ^ round;
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= ch + h1;
      h2 = Math.imul(h2, 0x85ebca6b);
    }
  }
  return `fb_${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function generateLoginIdForRole(
  role: ProvisionableRole,
  existingAccounts: ProvisionedAccount[],
): string {
  const prefixMap: Record<ProvisionableRole, string> = {
    student: 'CS-2026-',
    faculty: 'FAC-2026-',
    parent: 'PAR-2026-',
    admin: 'ADM-2026-',
  };
  const prefix = prefixMap[role];
  const existingSet = new Set(existingAccounts.map((a) => a.loginId.toUpperCase()));
  for (let attempt = 0; attempt < 100; attempt++) {
    const num = String(Math.floor(1000 + Math.random() * 9000));
    const candidate = `${prefix}${num}`;
    if (!existingSet.has(candidate)) return candidate;
  }
  return `${prefix}${Date.now().toString().slice(-4)}`;
}

export function generateStrongPassword(length = 10): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghjkmnpqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$!';
  const all = upper + lower + digits + symbols;
  const pick = (pool: string) => pool[Math.floor(Math.random() * pool.length)];
  const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
  while (chars.length < length) {
    chars.push(pick(all));
  }
  return chars.sort(() => Math.random() - 0.5).join('');
}

// Default hash token marker for pre-seeded demo accounts ('nexora123')
const SEEDED_DEFAULT_TOKEN = '__SEEDED_DEMO_DEFAULT__';

const INITIAL_ACCOUNTS: ProvisionedAccount[] = [
  {
    id: 'demo-student-1',
    loginId: 'CS-2024-0418',
    email: 'aarav@nexora.edu',
    displayName: 'Aarav Sharma',
    role: 'student',
    department: 'B.Tech Computer Science',
    salt: 'seed-stu-1',
    passwordHash: SEEDED_DEFAULT_TOKEN,
    status: 'active',
    isOnboarded: true,
    termsAccepted: true,
    createdBy: 'System Seed',
    createdAt: '2024-08-01T00:00:00Z',
    updatedAt: '2026-11-28T00:00:00Z',
  },
  {
    id: 'demo-faculty-1',
    loginId: 'FAC-2021-0109',
    email: 'faculty@nexora.edu',
    displayName: 'Prof. Ananya Iyer',
    role: 'faculty',
    department: 'Computer Science (CSE)',
    salt: 'seed-fac-1',
    passwordHash: SEEDED_DEFAULT_TOKEN,
    status: 'active',
    isOnboarded: true,
    termsAccepted: true,
    createdBy: 'System Seed',
    createdAt: '2024-07-01T00:00:00Z',
    updatedAt: '2026-11-28T00:00:00Z',
  },
  {
    id: 'demo-parent-1',
    loginId: 'PAR-2024-0418',
    email: 'parent@nexora.edu',
    displayName: 'Vikram Sharma',
    role: 'parent',
    linkedStudentId: 'CS-2024-0418',
    salt: 'seed-par-1',
    passwordHash: SEEDED_DEFAULT_TOKEN,
    status: 'active',
    isOnboarded: true,
    termsAccepted: true,
    createdBy: 'System Seed',
    createdAt: '2024-08-01T00:00:00Z',
    updatedAt: '2026-11-28T00:00:00Z',
  },
  {
    id: 'demo-admin-1',
    loginId: 'ADM-2020-0012',
    email: 'admin@nexora.edu',
    displayName: 'Rajesh Kumar',
    role: 'admin',
    department: 'Administration',
    salt: 'seed-adm-1',
    passwordHash: SEEDED_DEFAULT_TOKEN,
    status: 'active',
    isOnboarded: true,
    termsAccepted: true,
    createdBy: 'System Seed',
    createdAt: '2024-06-01T00:00:00Z',
    updatedAt: '2026-11-28T00:00:00Z',
  },
];

interface AccountsState {
  accounts: ProvisionedAccount[];
  createAccount: (input: CreateAccountInput) => Promise<ProvisionedAccount>;
  resetAccountPassword: (id: string, newPassword: string) => Promise<void>;
  toggleAccountStatus: (id: string) => void;
  deleteAccount: (id: string) => void;
  markAccountOnboarded: (id: string) => void;
  authenticateCredential: (
    identifier: string,
    password: string,
  ) => Promise<ProvisionedAccount | null>;
}

export const useAccountsStore = create<AccountsState>()(
  persist(
    (set, get) => ({
      accounts: INITIAL_ACCOUNTS,

      createAccount: async (input) => {
        const normalizedLoginId = input.loginId.trim().toUpperCase();
        const normalizedEmail = input.email.trim().toLowerCase();

        if (!normalizedLoginId) {
          throw new Error('Login ID is required.');
        }
        if (!normalizedEmail) {
          throw new Error('Institutional email is required.');
        }
        if (input.password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }

        const existing = get().accounts.find(
          (a) =>
            a.loginId.toUpperCase() === normalizedLoginId ||
            a.email.toLowerCase() === normalizedEmail,
        );
        if (existing) {
          throw new Error(
            existing.loginId.toUpperCase() === normalizedLoginId
              ? `Login ID "${normalizedLoginId}" is already assigned to ${existing.displayName}.`
              : `Email "${normalizedEmail}" is already registered to ${existing.displayName}.`,
          );
        }

        const salt = `nx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const passwordHash = await hashPassword(input.password, salt);
        const now = new Date().toISOString();

        const created: ProvisionedAccount = {
          id: `acc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          loginId: normalizedLoginId,
          email: normalizedEmail,
          displayName: input.displayName.trim(),
          role: input.role,
          department: input.department?.trim() || undefined,
          linkedStudentId: input.linkedStudentId?.trim().toUpperCase() || undefined,
          salt,
          passwordHash,
          status: 'active',
          isOnboarded: input.isOnboarded ?? input.role !== 'student',
          termsAccepted: true,
          createdBy: input.createdBy || 'Admin',
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({ accounts: [created, ...state.accounts] }));
        return created;
      },

      resetAccountPassword: async (id, newPassword) => {
        if (newPassword.length < 6) {
          throw new Error('New password must be at least 6 characters.');
        }
        const salt = `nx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const passwordHash = await hashPassword(newPassword, salt);
        set((state) => ({
          accounts: state.accounts.map((acc) =>
            acc.id === id
              ? { ...acc, salt, passwordHash, updatedAt: new Date().toISOString() }
              : acc,
          ),
        }));
      },

      toggleAccountStatus: (id) =>
        set((state) => ({
          accounts: state.accounts.map((acc) =>
            acc.id === id
              ? {
                  ...acc,
                  status: acc.status === 'active' ? 'disabled' : 'active',
                  updatedAt: new Date().toISOString(),
                }
              : acc,
          ),
        })),

      deleteAccount: (id) =>
        set((state) => ({
          accounts: state.accounts.filter((acc) => acc.id !== id),
        })),

      markAccountOnboarded: (id) =>
        set((state) => ({
          accounts: state.accounts.map((acc) =>
            acc.id === id
              ? { ...acc, isOnboarded: true, updatedAt: new Date().toISOString() }
              : acc,
          ),
        })),

      authenticateCredential: async (identifier, password) => {
        const normalized = identifier.trim().toLowerCase();
        // Legacy demo alias support
        const lookup = normalized === 'student@nexora.edu' ? 'aarav@nexora.edu' : normalized;

        const account = get().accounts.find(
          (a) => a.email.toLowerCase() === lookup || a.loginId.toLowerCase() === lookup,
        );
        if (!account) return null;

        if (account.status === 'disabled') {
          throw new Error('This account has been disabled by Administration.');
        }

        if (account.passwordHash === SEEDED_DEFAULT_TOKEN) {
          if (password === 'nexora123') return account;
          return null;
        }

        const candidateHash = await hashPassword(password, account.salt);
        if (candidateHash === account.passwordHash) {
          return account;
        }
        return null;
      },
    }),
    {
      name: 'nexora-provisioned-accounts',
    },
  ),
);

export function roleToPortalRoute(role: UserRole): string {
  if (role === 'faculty' || role === 'hod') return '/faculty';
  if (
    role === 'admin' ||
    role === 'principal' ||
    role === 'accountant' ||
    role === 'librarian' ||
    role === 'placement_officer'
  ) {
    return '/admin';
  }
  return '/dashboard';
}
