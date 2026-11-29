import { useState, useEffect, type FC } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Send,
  Phone,
  HelpCircle,
} from 'lucide-react';
import NexoraLogo from '@/components/brand/NexoraLogo';
import ThemeToggle from '@/components/layout/ThemeToggle';
import { Modal } from '@/components/ui/Modal';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Institutional ID or email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RoleOption = 'student' | 'faculty' | 'admin' | 'parent';

const ROLE_OPTIONS: {
  value: RoleOption;
  label: string;
  inputLabel: string;
  placeholder: string;
  demoEmail: string;
}[] = [
  {
    value: 'student',
    label: 'Student',
    inputLabel: 'Student ID or institutional email',
    placeholder: 'CS-2024-0418 or aarav@nexora.edu',
    demoEmail: 'aarav@nexora.edu',
  },
  {
    value: 'faculty',
    label: 'Faculty',
    inputLabel: 'Faculty ID or institutional email',
    placeholder: 'FAC-2021-0109 or faculty@nexora.edu',
    demoEmail: 'faculty@nexora.edu',
  },
  {
    value: 'admin',
    label: 'Admin',
    inputLabel: 'Admin ID or institutional email',
    placeholder: 'ADM-2020-0012 or admin@nexora.edu',
    demoEmail: 'admin@nexora.edu',
  },
  {
    value: 'parent',
    label: 'Parent',
    inputLabel: 'Parent ID or registered email',
    placeholder: 'PAR-2024-0418 or parent@nexora.edu',
    demoEmail: 'parent@nexora.edu',
  },
];

const REMEMBER_EMAIL_KEY = 'nexora-remembered-email';

function getRoleRedirectPath(role?: UserRole): string {
  switch (role) {
    case 'faculty':
    case 'hod':
      return '/faculty';
    case 'admin':
    case 'principal':
    case 'accountant':
    case 'librarian':
    case 'placement_officer':
      return '/admin';
    case 'student':
    case 'parent':
    case 'guest':
    default:
      return '/dashboard';
  }
}

const LoginPage: FC = () => {
  const navigate = useNavigate();
  const { login, loginWithGoogle, isFirebaseReady, isAuthenticated, user } = useAuthStore();

  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleOption>('student');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: 'Account Access Issue',
    message: '',
  });
  const [isSendingContact, setIsSendingContact] = useState(false);

  const savedEmail =
    typeof window !== 'undefined' ? localStorage.getItem(REMEMBER_EMAIL_KEY) || '' : '';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: savedEmail,
      password: '',
      rememberMe: Boolean(savedEmail),
    },
  });

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'student' && !user.termsAccepted) {
        navigate('/terms', { replace: true });
      } else if (user.role === 'student' && !user.isOnboarded) {
        navigate('/onboarding', { replace: true });
      } else {
        navigate(getRoleRedirectPath(user.role), { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  const activeRoleMeta =
    ROLE_OPTIONS.find((r) => r.value === selectedRole) ?? ROLE_OPTIONS[0];

  const onSubmit = async (values: LoginFormValues) => {
    try {
      if (values.rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, values.email);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }

      await login(values.email, values.password);
      const currentUser = useAuthStore.getState().user;
      toast.success(`Welcome back, ${currentUser?.displayName || 'User'}!`);

      if (currentUser?.role === 'student' && !currentUser.termsAccepted) {
        navigate('/terms', { replace: true });
      } else if (currentUser?.role === 'student' && !currentUser.isOnboarded) {
        navigate('/onboarding', { replace: true });
      } else {
        navigate(getRoleRedirectPath(currentUser?.role), { replace: true });
      }
    } catch (error: any) {
      toast.error(error?.message || 'Sign in failed. Please check your credentials.');
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      await loginWithGoogle();
      const currentUser = useAuthStore.getState().user;
      toast.success(`Signed in as ${currentUser?.displayName || 'User'}`);
      if (currentUser?.role === 'student' && !currentUser.termsAccepted) {
        navigate('/terms', { replace: true });
      } else if (currentUser?.role === 'student' && !currentUser.isOnboarded) {
        navigate('/onboarding', { replace: true });
      } else {
        navigate(getRoleRedirectPath(currentUser?.role), { replace: true });
      }
    } catch (error: any) {
      toast.error(error?.message || 'Campus SSO sign-in is not configured.');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleRolePillClick = (role: RoleOption) => {
    setSelectedRole(role);
    if (!isFirebaseReady) {
      const target = ROLE_OPTIONS.find((r) => r.value === role);
      if (target) {
        setValue('email', target.demoEmail, { shouldValidate: true });
        setValue('password', 'nexora123', { shouldValidate: true });
      }
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      toast.error('Please fill in all fields before sending.');
      return;
    }
    setIsSendingContact(true);
    await new Promise((r) => setTimeout(r, 700));
    setIsSendingContact(false);
    setIsContactModalOpen(false);
    setContactForm({ name: '', email: '', subject: 'Account Access Issue', message: '' });
    toast.success('Your request has been forwarded to the NEXORA IT Helpdesk.');
  };

  return (
    <div className="min-h-screen flex flex-col justify-between nexora-auth-backdrop text-[var(--color-text-primary)]">
      {/* Top Bar */}
      <header className="w-full max-w-7xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between gap-4">
        <NexoraLogo size="md" showText />
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-block text-xs font-medium text-[var(--color-text-secondary)]">
            AY 2026-27 &bull; Semester VI
          </span>
          <ThemeToggle />
        </div>
      </header>

      {/* Centered Auth Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-[430px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-7 sm:p-8 shadow-sm dark:shadow-2xl dark:shadow-black/40"
        >
          {/* Card Heading */}
          <div className="text-center mb-6">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
              Sign in to NEXORA
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-[var(--color-text-secondary)]">
              Access your academic records, attendance, and fee ledger.
            </p>
          </div>

          {/* Role Selector Segmented Control */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] mb-5">
            {ROLE_OPTIONS.map((role) => {
              const active = selectedRole === role.value;
              return (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => handleRolePillClick(role.value)}
                  className={cn(
                    'py-1.5 px-2 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer',
                    active
                      ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)] shadow-sm'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]',
                  )}
                >
                  {role.label}
                </button>
              );
            })}
          </div>

          {/* Sign-In Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-medium text-[var(--color-text-primary)] mb-1.5"
              >
                {activeRoleMeta.inputLabel}
              </label>
              <input
                id="login-email"
                type="text"
                autoComplete="username"
                placeholder={activeRoleMeta.placeholder}
                {...register('email')}
                className={cn(
                  'w-full h-10 px-3.5 rounded-xl text-sm border bg-[var(--color-input-bg)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/60',
                  'focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30 focus:border-[var(--color-primary)] transition-all',
                  errors.email ? 'border-[var(--color-error)]' : 'border-[var(--color-border)]',
                )}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-[var(--color-error)]">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-[var(--color-text-primary)]"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  {...register('password')}
                  className={cn(
                    'w-full h-10 pl-3.5 pr-10 rounded-xl text-sm border bg-[var(--color-input-bg)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/60',
                    'focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30 focus:border-[var(--color-primary)] transition-all',
                    errors.password ? 'border-[var(--color-error)]' : 'border-[var(--color-border)]',
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-[var(--color-error)]">{errors.password.message}</p>
              )}
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none pt-0.5">
              <input
                type="checkbox"
                {...register('rememberMe')}
                className="h-3.5 w-3.5 rounded border-[var(--color-border)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]/30"
              />
              <span className="text-xs text-[var(--color-text-secondary)]">
                Keep me signed in on this device for 7 days
              </span>
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-10 rounded-xl text-sm font-semibold bg-[var(--color-primary)] text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-dark)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign in to NEXORA'
              )}
            </button>

            {/* Divider */}
            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[var(--color-border)]" />
              <span className="mx-3 text-[11px] font-medium text-[var(--color-text-secondary)]">
                or
              </span>
              <div className="flex-grow border-t border-[var(--color-border)]" />
            </div>

            {/* Campus SSO / Google Auth */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isGoogleLoading}
              className="w-full h-10 rounded-xl text-xs sm:text-sm font-medium border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-hover)] text-[var(--color-text-primary)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isGoogleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" />
              )}
              <span>Continue with Campus SSO</span>
            </button>
          </form>

          {/* Demo credentials note (only shown when Firebase isn't configured) */}
          {!isFirebaseReady && (
            <div className="mt-5 pt-4 border-t border-[var(--color-border)] flex flex-col gap-1.5 text-center">
              <p className="text-[11px] text-[var(--color-text-secondary)]">
                Demo mode active &mdash; select a role pill above to auto-fill credentials (password:{' '}
                <code className="font-mono text-[var(--color-text-primary)]">nexora123</code>)
              </p>
              <button
                type="button"
                onClick={() => handleRolePillClick(selectedRole)}
                className="text-[11px] font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
              >
                Fill {activeRoleMeta.label} demo credentials ({activeRoleMeta.demoEmail})
              </button>
            </div>
          )}
        </motion.div>
      </main>

      {/* Bottom Footer */}
      <footer className="w-full max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--color-text-secondary)]">
        <div className="flex items-center gap-3">
          <span>NEXORA Academic Systems &bull; IT Helpdesk ext. 4100</span>
          <button
            type="button"
            onClick={() => setIsContactModalOpen(true)}
            className="text-[var(--color-primary)] hover:underline font-medium cursor-pointer"
          >
            Contact Admin
          </button>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/privacy" className="hover:text-[var(--color-text-primary)] transition-colors">
            Privacy &amp; Acceptable Use Policy
          </Link>
          <span>&bull;</span>
          <Link to="/terms" className="hover:text-[var(--color-text-primary)] transition-colors">
            Terms
          </Link>
        </div>
      </footer>

      {/* Contact Admin Modal */}
      <Modal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        title="Contact Campus IT Admin"
        subtitle="Need help accessing your NEXORA portal?"
        size="md"
      >
        <form onSubmit={handleContactSubmit} className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-3 text-xs text-[var(--color-text-secondary)]">
            <HelpCircle className="h-4 w-4 text-[var(--color-primary)] shrink-0" />
            <span>Helpdesk Support: ext. 4100 &bull; support@nexora.edu</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Full Name</label>
              <input
                type="text"
                value={contactForm.name}
                onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Aarav Sharma"
                className="nexora-input py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Email</label>
              <input
                type="email"
                value={contactForm.email}
                onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="aarav@nexora.edu"
                className="nexora-input py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Message</label>
            <textarea
              rows={3}
              value={contactForm.message}
              onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
              placeholder="Describe your login or role assignment issue..."
              className="nexora-input py-2 text-sm resize-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)]">
              <Phone className="h-3.5 w-3.5" /> Mon-Sat, 9 AM - 6 PM
            </span>
            <button
              type="submit"
              disabled={isSendingContact}
              className="nexora-btn-primary text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              {isSendingContact ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              Send Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LoginPage;
