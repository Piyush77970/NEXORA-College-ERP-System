import { type FC, type ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { NexoraLogo } from '@/components/brand/NexoraLogo';
import { useAuthStore } from '@/stores/authStore';
import type { UserRole } from '@/types';

export interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  children?: ReactNode;
  requireOnboarding?: boolean;
}

export function getDashboardPathForRole(role?: UserRole): string {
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

export const ProtectedRoute: FC<ProtectedRouteProps> = ({
  allowedRoles,
  children,
  requireOnboarding = true,
}) => {
  const location = useLocation();
  const { isAuthenticated, user, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--color-background)] text-[var(--color-text-primary)] p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col items-center gap-5"
        >
          <NexoraLogo size="lg" showText showTagline />
          <div className="flex items-center gap-2.5 text-sm font-medium text-[var(--color-text-secondary)]">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--color-primary)]" />
            <span>Verifying your session...</span>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Enforce terms acceptance and onboarding for students
  if (user.role === 'student') {
    if (!user.termsAccepted && location.pathname !== '/terms') {
      return <Navigate to="/terms" state={{ from: location }} replace />;
    }

    if (
      requireOnboarding &&
      user.termsAccepted &&
      !user.isOnboarded &&
      location.pathname !== '/onboarding'
    ) {
      return <Navigate to="/onboarding" replace />;
    }
  }

  // Enforce role-based access control
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
