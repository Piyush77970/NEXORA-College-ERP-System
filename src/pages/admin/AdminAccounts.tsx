import { useState, useMemo, type FC } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  KeyRound,
  UserPlus,
  Copy,
  Check,
  RefreshCw,
  Eye,
  EyeOff,
  ShieldCheck,
  GraduationCap,
  BookOpen,
  Users,
  Building2,
  Trash2,
  Ban,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { SearchBar } from '@/components/ui/SearchBar';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import {
  useAccountsStore,
  generateLoginIdForRole,
  generateStrongPassword,
  type ProvisionableRole,
  type ProvisionedAccount,
} from '@/stores/accountsStore';
import { useAuthStore } from '@/stores/authStore';
import { cn, formatDate } from '@/lib/utils';

const ROLE_META: Record<
  ProvisionableRole,
  {
    label: string;
    shortLabel: string;
    badge: BadgeVariant;
    icon: typeof GraduationCap;
    description: string;
    idPlaceholder: string;
  }
> = {
  student: {
    label: 'Student',
    shortLabel: 'Student',
    badge: 'info',
    icon: GraduationCap,
    description: 'Attendance, timetable, fees & results',
    idPlaceholder: 'CS-2026-0512',
  },
  faculty: {
    label: 'Staff / Faculty',
    shortLabel: 'Staff',
    badge: 'purple',
    icon: BookOpen,
    description: 'Class rosters, attendance, marks & resources',
    idPlaceholder: 'FAC-2026-0115',
  },
  parent: {
    label: 'Parent / Guardian',
    shortLabel: 'Parent',
    badge: 'warning',
    icon: Users,
    description: 'Ward attendance, grades & fee ledger',
    idPlaceholder: 'PAR-2026-0512',
  },
  admin: {
    label: 'Administrator',
    shortLabel: 'Admin',
    badge: 'success',
    icon: Building2,
    description: 'Full ERP management & user provisioning',
    idPlaceholder: 'ADM-2026-0020',
  },
};

const DEPARTMENTS = [
  'B.Tech Computer Science',
  'Electronics & Comm. (ECE)',
  'Mechanical Engg. (MECH)',
  'AI & Data Science',
  'Information Tech. (IT)',
  'Administration',
  'Accounts & Finance',
];

export const AdminAccounts: FC = () => {
  const currentUser = useAuthStore((s) => s.user);
  const {
    accounts,
    createAccount,
    resetAccountPassword,
    toggleAccountStatus,
    deleteAccount,
  } = useAccountsStore();

  const [roleFilter, setRoleFilter] = useState<'all' | ProvisionableRole>('all');
  const [search, setSearch] = useState('');

  // Create Modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [role, setRole] = useState<ProvisionableRole>('student');
  const [displayName, setDisplayName] = useState('');
  const [loginId, setLoginId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(true);
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [linkedStudentId, setLinkedStudentId] = useState('CS-2024-0418');
  const [preOnboarded, setPreOnboarded] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  // Post-create credentials receipt state (shown once after creation)
  const [createdSlip, setCreatedSlip] = useState<{
    account: ProvisionedAccount;
    plainPassword: string;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Reset Password Modal state
  const [resetTarget, setResetTarget] = useState<ProvisionedAccount | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(true);
  const [isResetting, setIsResetting] = useState(false);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<ProvisionedAccount | null>(null);

  const stats = useMemo(() => {
    return {
      total: accounts.length,
      student: accounts.filter((a) => a.role === 'student').length,
      faculty: accounts.filter((a) => a.role === 'faculty').length,
      parent: accounts.filter((a) => a.role === 'parent').length,
      admin: accounts.filter((a) => a.role === 'admin').length,
    };
  }, [accounts]);

  const filteredAccounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (roleFilter !== 'all' && acc.role !== roleFilter) return false;
      if (!q) return true;
      return (
        acc.displayName.toLowerCase().includes(q) ||
        acc.loginId.toLowerCase().includes(q) ||
        acc.email.toLowerCase().includes(q) ||
        (acc.department || '').toLowerCase().includes(q)
      );
    });
  }, [accounts, roleFilter, search]);

  const openCreateModal = (initialRole: ProvisionableRole = 'student') => {
    setRole(initialRole);
    setDisplayName('');
    setLoginId(generateLoginIdForRole(initialRole, accounts));
    setEmail('');
    setPassword(generateStrongPassword());
    setShowPassword(true);
    setDepartment(initialRole === 'admin' ? 'Administration' : DEPARTMENTS[0]);
    setLinkedStudentId('CS-2024-0418');
    setPreOnboarded(true);
    setCreatedSlip(null);
    setCreateOpen(true);
  };

  const handleRoleChange = (nextRole: ProvisionableRole) => {
    setRole(nextRole);
    setLoginId(generateLoginIdForRole(nextRole, accounts));
    if (nextRole === 'admin') {
      setDepartment('Administration');
    }
  };

  const handleNameBlur = () => {
    if (!email.trim() && displayName.trim()) {
      const slug = displayName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .slice(0, 2)
        .join('.');
      if (slug) {
        setEmail(`${slug}@nexora.edu`);
      }
    }
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      toast.success(`${label} copied`);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      toast.error('Clipboard permission denied');
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      toast.error('Full name is required');
      return;
    }
    if (!loginId.trim()) {
      toast.error('Login ID is required');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      toast.error('Please enter a valid institutional email');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setIsCreating(true);
    try {
      const created = await createAccount({
        loginId,
        email,
        displayName,
        role,
        password,
        department: role === 'parent' ? undefined : department,
        linkedStudentId: role === 'parent' ? linkedStudentId : undefined,
        isOnboarded: role === 'student' ? preOnboarded : true,
        createdBy: currentUser?.displayName || 'Admin',
      });
      setCreatedSlip({ account: created, plainPassword: password });
      toast.success(`${ROLE_META[role].label} login created (${created.loginId})`);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create account');
    } finally {
      setIsCreating(false);
    }
  };

  const openResetModal = (acc: ProvisionedAccount) => {
    setResetTarget(acc);
    setNewPassword(generateStrongPassword());
    setShowResetPassword(true);
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setIsResetting(true);
    try {
      await resetAccountPassword(resetTarget.id, newPassword);
      toast.success(`Password updated for ${resetTarget.loginId}`);
      setResetTarget(null);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to reset password');
    } finally {
      setIsResetting(false);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (currentUser && deleteTarget.id === currentUser.uid) {
      toast.error('You cannot delete your currently signed-in admin account.');
      setDeleteTarget(null);
      return;
    }
    deleteAccount(deleteTarget.id);
    toast.success(`Removed account ${deleteTarget.loginId}`);
    setDeleteTarget(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--color-text-primary)]">
            Login IDs &amp; Passwords
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[var(--color-text-secondary)]">
            Create and manage institutional login credentials for new Students, Staff/Faculty,
            Parents, and Administrators.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<UserPlus className="h-4 w-4" />}
          onClick={() => openCreateModal('student')}
        >
          Create Login ID
        </Button>
      </div>

      {/* Role Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <Card
          className="p-4 cursor-pointer"
          onClick={() => setRoleFilter('all')}
        >
          <p className="text-xs font-medium text-[var(--color-text-secondary)]">All Accounts</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[var(--color-text-primary)]">
            {stats.total}
          </p>
        </Card>
        {(Object.keys(ROLE_META) as ProvisionableRole[]).map((key) => {
          const meta = ROLE_META[key];
          const Icon = meta.icon;
          return (
            <Card
              key={key}
              className={cn(
                'p-4 cursor-pointer',
                roleFilter === key && 'border-[var(--color-primary)]',
              )}
              onClick={() => setRoleFilter(key)}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[var(--color-text-secondary)]">
                  {meta.label}
                </p>
                <Icon className="h-4 w-4 text-[var(--color-primary)]" />
              </div>
              <p className="mt-1.5 font-display text-2xl font-bold text-[var(--color-text-primary)]">
                {stats[key]}
              </p>
            </Card>
          );
        })}
      </div>

      {/* Filter & Search Bar */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'student', 'faculty', 'parent', 'admin'] as const).map((tab) => {
              const active = roleFilter === tab;
              const label = tab === 'all' ? 'All Roles' : ROLE_META[tab].label;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setRoleFilter(tab)}
                  className={cn(
                    'px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer',
                    active
                      ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                      : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]',
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="w-full md:w-72">
            <SearchBar
              value={search}
              onChange={setSearch}
              inputSize="sm"
              placeholder="Search name, Login ID, or email..."
            />
          </div>
        </div>
      </Card>

      {/* Provisioned Accounts Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]/50 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Login ID</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Department / Ward</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Created</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] text-xs sm:text-sm">
              {filteredAccounts.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-sm text-[var(--color-text-secondary)]"
                  >
                    No accounts match your filter. Click &ldquo;Create Login ID&rdquo; to add one.
                  </td>
                </tr>
              ) : (
                filteredAccounts.map((acc) => {
                  const meta = ROLE_META[acc.role];
                  return (
                    <tr
                      key={acc.id}
                      className="hover:bg-[var(--color-hover)]/40 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[180px]">
                          <Avatar name={acc.displayName} size="sm" />
                          <div className="min-w-0">
                            <p className="font-semibold text-[var(--color-text-primary)] truncate">
                              {acc.displayName}
                            </p>
                            <p className="text-xs text-[var(--color-text-secondary)] truncate">
                              {acc.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => copyText(acc.loginId, 'Login ID')}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-primary)] transition-colors cursor-pointer"
                          title="Copy Login ID"
                        >
                          {acc.loginId}
                          <Copy className="h-3 w-3 text-[var(--color-text-secondary)]" />
                        </button>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <Badge variant={meta.badge} size="sm">
                          {meta.shortLabel}
                        </Badge>
                      </td>

                      <td className="py-3 px-4 text-xs text-[var(--color-text-secondary)] whitespace-nowrap">
                        {acc.role === 'parent'
                          ? `Ward: ${acc.linkedStudentId || 'Unlinked'}`
                          : acc.department || '—'}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <Badge variant={acc.status === 'active' ? 'success' : 'error'} size="sm" dot>
                          {acc.status === 'active' ? 'Active' : 'Disabled'}
                        </Badge>
                      </td>

                      <td className="py-3 px-4 text-xs text-[var(--color-text-secondary)] whitespace-nowrap">
                        {formatDate(acc.createdAt)}
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openResetModal(acc)}
                            title="Reset Password"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-hover)] text-[var(--color-text-primary)] cursor-pointer"
                          >
                            <KeyRound className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                            Reset
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              toggleAccountStatus(acc.id);
                              toast.success(
                                acc.status === 'active'
                                  ? `Disabled login for ${acc.loginId}`
                                  : `Re-enabled login for ${acc.loginId}`,
                              );
                            }}
                            title={acc.status === 'active' ? 'Disable Account' : 'Enable Account'}
                            className="p-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-hover)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
                          >
                            {acc.status === 'active' ? (
                              <Ban className="h-3.5 w-3.5 text-amber-500" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(acc)}
                            title="Delete Account"
                            className="p-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-red-500/10 text-[var(--color-text-secondary)] hover:text-[var(--color-error)] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create Login ID & Password Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title={createdSlip ? 'Credentials Ready to Share' : 'Create Login ID & Password'}
        subtitle={
          createdSlip
            ? 'Save or copy these credentials now. Passwords are stored hashed for security.'
            : 'Provision portal access for a Student, Staff/Faculty member, Parent, or Admin.'
        }
        size="lg"
      >
        {createdSlip ? (
          <div className="space-y-5">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm">
                <p className="font-semibold text-[var(--color-text-primary)]">
                  Account created for {createdSlip.account.displayName} (
                  {ROLE_META[createdSlip.account.role].label})
                </p>
                <p className="text-[var(--color-text-secondary)] mt-0.5">
                  They can immediately sign in on the NEXORA login page using either their Login ID
                  or institutional email.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/60 p-4 space-y-3 text-xs sm:text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[var(--color-text-secondary)]">Login ID</span>
                <div className="flex items-center gap-2">
                  <code className="font-mono font-bold text-[var(--color-text-primary)]">
                    {createdSlip.account.loginId}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText(createdSlip.account.loginId, 'Login ID')}
                    className="p-1 rounded hover:bg-[var(--color-hover)] cursor-pointer"
                  >
                    {copiedField === 'Login ID' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[var(--color-text-secondary)]">Email</span>
                <span className="font-medium text-[var(--color-text-primary)]">
                  {createdSlip.account.email}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[var(--color-text-secondary)]">Temporary Password</span>
                <div className="flex items-center gap-2">
                  <code className="font-mono font-bold text-[var(--color-primary)]">
                    {createdSlip.plainPassword}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText(createdSlip.plainPassword, 'Password')}
                    className="p-1 rounded hover:bg-[var(--color-hover)] cursor-pointer"
                  >
                    {copiedField === 'Password' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[var(--color-text-secondary)]">Assigned Role</span>
                <Badge variant={ROLE_META[createdSlip.account.role].badge} size="sm">
                  {ROLE_META[createdSlip.account.role].label}
                </Badge>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                leftIcon={<Copy className="h-4 w-4" />}
                onClick={() =>
                  copyText(
                    `NEXORA Portal Credentials\nName: ${createdSlip.account.displayName}\nRole: ${ROLE_META[createdSlip.account.role].label}\nLogin ID: ${createdSlip.account.loginId}\nEmail: ${createdSlip.account.email}\nPassword: ${createdSlip.plainPassword}`,
                    'Welcome Slip',
                  )
                }
              >
                Copy Full Slip
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => openCreateModal(role)}
                >
                  Create Another
                </Button>
                <Button type="button" variant="primary" onClick={() => setCreateOpen(false)}>
                  Done
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            {/* Role Selector Cards */}
            <div>
              <label className="block text-xs font-semibold text-[var(--color-text-primary)] mb-2">
                1. Select Account Role
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(Object.keys(ROLE_META) as ProvisionableRole[]).map((r) => {
                  const meta = ROLE_META[r];
                  const Icon = meta.icon;
                  const active = role === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => handleRoleChange(r)}
                      className={cn(
                        'p-3 rounded-xl border text-left transition-all cursor-pointer',
                        active
                          ? 'border-[var(--color-primary)] bg-[var(--color-nav-active-bg)]/60 dark:bg-[#1A2547]/60'
                          : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-hover)]/50',
                      )}
                    >
                      <Icon className="h-4 w-4 text-[var(--color-primary)] mb-1.5" />
                      <p className="text-xs font-bold text-[var(--color-text-primary)]">
                        {meta.shortLabel}
                      </p>
                      <p className="text-[10px] text-[var(--color-text-secondary)] mt-0.5 line-clamp-2">
                        {meta.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                label="Full Name"
                placeholder="e.g. Riya Verma"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                onBlur={handleNameBlur}
              />

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-medium text-[var(--color-text-primary)]">
                    Login ID
                  </label>
                  <button
                    type="button"
                    onClick={() => setLoginId(generateLoginIdForRole(role, accounts))}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Auto-generate
                  </button>
                </div>
                <input
                  type="text"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value.toUpperCase())}
                  placeholder={ROLE_META[role].idPlaceholder}
                  className="nexora-input h-11 py-2 font-mono text-sm"
                />
              </div>

              <Input
                label="Institutional Email"
                type="email"
                placeholder="riya.verma@nexora.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              {role === 'parent' ? (
                <Input
                  label="Linked Ward Student ID"
                  placeholder="CS-2024-0418"
                  value={linkedStudentId}
                  onChange={(e) => setLinkedStudentId(e.target.value.toUpperCase())}
                />
              ) : (
                <div>
                  <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                    Department
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl text-sm border border-[var(--color-border)] bg-[var(--color-input-bg)] text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Password Input + Generator */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-[var(--color-text-primary)]">
                  Initial Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setPassword(generateStrongPassword());
                    setShowPassword(true);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" />
                  Generate Strong Password
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="nexora-input h-11 py-2 pr-10 font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {role === 'student' && (
              <label className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={preOnboarded}
                  onChange={(e) => setPreOnboarded(e.target.checked)}
                  className="h-4 w-4 rounded border-[var(--color-border)] text-[var(--color-primary)]"
                />
                <span>Mark student profile as pre-onboarded (skip 3-step onboarding wizard)</span>
              </label>
            )}

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
              <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={isCreating}>
                Create {ROLE_META[role].shortLabel} Login
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        isOpen={!!resetTarget}
        onClose={() => setResetTarget(null)}
        title="Reset Account Password"
        subtitle={
          resetTarget
            ? `Set a new password for ${resetTarget.displayName} (${resetTarget.loginId})`
            : ''
        }
        size="md"
      >
        <form onSubmit={handleResetSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium text-[var(--color-text-primary)]">
                New Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setNewPassword(generateStrongPassword());
                  setShowResetPassword(true);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
              >
                <Sparkles className="h-3 w-3" />
                Generate
              </button>
            </div>
            <div className="relative">
              <input
                type={showResetPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="nexora-input h-11 py-2 pr-10 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => setShowResetPassword((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] cursor-pointer"
              >
                {showResetPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--color-border)]">
            <Button type="button" variant="secondary" onClick={() => setResetTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isResetting}>
              Update Password
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Login Account?"
        message={
          deleteTarget
            ? `Permanently revoke login credentials for ${deleteTarget.displayName} (${deleteTarget.loginId})?`
            : ''
        }
        confirmLabel="Revoke & Delete"
        danger
      />
    </motion.div>
  );
};

export default AdminAccounts;
