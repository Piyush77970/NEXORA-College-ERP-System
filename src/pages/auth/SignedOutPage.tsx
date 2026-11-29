import { type FC } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import NexoraLogo from '@/components/brand/NexoraLogo';
import ThemeToggle from '@/components/layout/ThemeToggle';
import { useAuthStore, type SignedOutSummary } from '@/stores/authStore';

function formatSignedOutTime(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

const SignedOutPage: FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const lastSignedOutUser = useAuthStore((s) => s.lastSignedOutUser);

  const stateSummary = (location.state as { summary?: SignedOutSummary } | null)?.summary;
  const summary = stateSummary ?? lastSignedOutUser;

  const accountName = summary?.displayName || 'Aarav Sharma';
  const accountId = summary?.institutionalId || 'CS-2024-0418';
  const signedOutAt = formatSignedOutTime(summary?.signedOutAt);

  return (
    <div className="min-h-screen flex flex-col justify-between nexora-auth-backdrop text-[var(--color-text-primary)]">
      {/* Top Header */}
      <header className="w-full max-w-7xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between gap-4">
        <NexoraLogo size="md" showText />
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-[var(--color-text-secondary)]">
            Session ended
          </span>
          <ThemeToggle />
        </div>
      </header>

      {/* Centered Signed-Out Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-[430px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-7 sm:p-8 shadow-sm dark:shadow-2xl dark:shadow-black/40 text-center"
        >
          {/* Green Status Icon */}
          <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
            <CheckCircle2 className="h-5 w-5" />
          </div>

          <h1 className="font-display text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
            You have been signed out
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[var(--color-text-secondary)] leading-relaxed">
            Your NEXORA session ended safely. Close shared browser windows to protect your academic
            and fee records.
          </p>

          {/* Session Summary Box */}
          <div className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/60 p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[var(--color-text-secondary)]">Account</span>
              <span className="font-semibold text-[var(--color-text-primary)]">{accountName}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[var(--color-text-secondary)]">ID</span>
              <span className="font-mono font-semibold text-[var(--color-text-primary)]">
                {accountId}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[var(--color-text-secondary)]">Signed out</span>
              <span className="font-medium text-[var(--color-text-primary)]">{signedOutAt}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full h-10 rounded-xl text-sm font-semibold bg-[var(--color-primary)] text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-dark)] transition-all cursor-pointer"
            >
              Sign in again
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem('nexora-remembered-email');
                navigate('/login');
              }}
              className="w-full h-10 rounded-xl text-xs sm:text-sm font-medium border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-hover)] text-[var(--color-text-primary)] transition-all cursor-pointer"
            >
              Switch account
            </button>
          </div>
        </motion.div>
      </main>

      {/* Bottom Footer */}
      <footer className="w-full max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--color-text-secondary)]">
        <span>NEXORA Academic Systems &bull; IT Helpdesk ext. 4100</span>
        <Link to="/privacy" className="hover:text-[var(--color-text-primary)] transition-colors">
          Privacy &amp; Acceptable Use Policy
        </Link>
      </footer>
    </div>
  );
};

export default SignedOutPage;
