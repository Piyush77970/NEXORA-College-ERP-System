import { type FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Compass, Home } from 'lucide-react';
import { NexoraLogo } from '@/components/brand/NexoraLogo';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Button } from '@/components/ui/Button';
import { getDashboardPathForRole } from '@/components/auth/ProtectedRoute';
import { useAuthStore } from '@/stores/authStore';

const NotFoundPage: FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();

  const homePath = isAuthenticated && user ? getDashboardPathForRole(user.role) : '/login';
  const homeLabel = isAuthenticated && user ? 'Go to Dashboard' : 'Go to Login';

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[var(--color-background)] text-[var(--color-text-primary)] px-4 py-12">
      {/* Background ambient glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-[var(--color-primary)]/15 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[var(--color-cyan)]/15 blur-3xl" />
      </div>

      {/* Top bar */}
      <div className="absolute top-5 left-5 right-5 flex items-center justify-between max-w-6xl mx-auto">
        <NexoraLogo size="md" showText showTagline />
        <ThemeToggle />
      </div>

      {/* Main 404 Card */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-lg w-full text-center"
      >
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 shadow-lg shadow-[var(--color-primary)]/10">
          <Compass className="h-10 w-10 text-[var(--color-primary)]" />
        </div>

        <motion.h1
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="font-display text-7xl sm:text-8xl font-extrabold tracking-tight bg-gradient-to-r from-[var(--color-primary)] via-purple-400 to-[var(--color-cyan)] bg-clip-text text-transparent"
        >
          404
        </motion.h1>

        <h2 className="mt-3 font-heading text-2xl sm:text-3xl font-bold text-[var(--color-text-primary)]">
          Page Not Found
        </h2>

        <p className="mt-3 text-sm sm:text-base text-[var(--color-text-secondary)] leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist, has been moved, or you may not have
          permission to view it.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            variant="primary"
            size="lg"
            leftIcon={<Home className="h-4 w-4" />}
            onClick={() => navigate(homePath, { replace: true })}
          >
            {homeLabel}
          </Button>
          <Button
            variant="secondary"
            size="lg"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate(-1)}
          >
            Go Back
          </Button>
        </div>

        <p className="mt-10 text-xs text-[var(--color-text-secondary)]">
          NEXORA College ERP &bull; Learn &bull; Manage &bull; Grow
        </p>
      </motion.div>
    </div>
  );
};

export default NotFoundPage;
