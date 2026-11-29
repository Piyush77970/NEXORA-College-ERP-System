import { useState, type FC } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Mail, ArrowLeft, Loader2, CheckCircle2, KeyRound } from 'lucide-react';
import NexoraLogo from '@/components/brand/NexoraLogo';
import ThemeToggle from '@/components/layout/ThemeToggle';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required')
    .email('Please enter a valid email address'),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

const ForgotPasswordPage: FC = () => {
  const { resetPassword } = useAuthStore();
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: ForgotPasswordFormValues) => {
    try {
      await resetPassword(data.email);
      setSubmittedEmail(data.email);
      toast.success('Password reset instructions sent!');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to send reset link. Please try again.';
      toast.error(message);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between nexora-auth-backdrop text-[var(--color-text-primary)] px-4 py-6 sm:px-8">
      {/* Top Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Login</span>
        </Link>
        <ThemeToggle />
      </div>

      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[440px] mx-auto my-8"
      >
        <div className="glass-effect bg-[var(--color-card)]/90 border border-[var(--color-border)] rounded-2xl p-6 sm:p-8 shadow-xl shadow-purple-950/5">
          <div className="flex flex-col items-center text-center mb-6">
            <NexoraLogo size="md" showText className="mb-5" />

            {!submittedEmail ? (
              <>
                <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 flex items-center justify-center text-[var(--color-primary)] mb-4">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h1 className="font-display text-2xl font-bold text-[var(--color-text-primary)]">
                  Reset Password
                </h1>
                <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">
                  Enter your institutional email address and we&apos;ll send you a link to reset your password.
                </p>
              </>
            ) : (
              <>
                <div className="w-14 h-14 rounded-2xl bg-[var(--color-success)]/15 border border-[var(--color-success)]/30 flex items-center justify-center text-[var(--color-success)] mb-4">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h1 className="font-display text-2xl font-bold text-[var(--color-text-primary)]">
                  Check Your Email
                </h1>
                <p className="mt-2 text-sm text-[var(--color-text-secondary)] leading-relaxed">
                  We&apos;ve sent a password reset link to{' '}
                  <span className="font-semibold text-[var(--color-text-primary)]">
                    {submittedEmail}
                  </span>
                  . Please check your inbox and spam folder.
                </p>
              </>
            )}
          </div>

          {!submittedEmail ? (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="reset-email"
                  className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[var(--color-text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@nexora.edu"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.email)}
                    className={cn(
                      'nexora-input pl-10 pr-4 py-2.5 text-sm',
                      errors.email &&
                        'border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-[var(--color-error)]/20'
                    )}
                    {...register('email')}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs text-[var(--color-error)]" role="alert">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="nexora-btn-primary w-full flex items-center justify-center gap-2 py-3 text-sm disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending Reset Link...</span>
                  </>
                ) : (
                  <span>Send Reset Link</span>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              <Link
                to="/login"
                className="nexora-btn-primary w-full flex items-center justify-center gap-2 py-3 text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to Sign In</span>
              </Link>
              <button
                type="button"
                onClick={() => setSubmittedEmail(null)}
                className="w-full py-2.5 px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-hover)] text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer"
              >
                Try a different email
              </button>
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-[var(--color-border)] text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Login</span>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Footer */}
      <footer className="text-center text-xs text-[var(--color-text-secondary)]/80 pb-1">
        &copy; 2026 NEXORA. All rights reserved.
      </footer>
    </div>
  );
};

export default ForgotPasswordPage;
