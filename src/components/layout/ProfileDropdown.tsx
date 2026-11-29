import { useState, type FC } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { User as UserIcon, Settings, LogOut } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Dropdown, type DropdownItem } from '@/components/ui/Dropdown';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useAuthStore } from '@/stores/authStore';
import type { UserRole } from '@/types';

function getProfileRoute(role?: UserRole): string {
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
  return '/dashboard/profile';
}

function getSettingsRoute(role?: UserRole): string {
  if (role === 'admin' || role === 'principal') return '/admin/settings';
  if (role === 'faculty' || role === 'hod') return '/faculty';
  return '/dashboard/settings';
}

export const ProfileDropdown: FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      const summary = await logout();
      toast.success('Signed out safely');
      setLogoutDialogOpen(false);
      navigate('/signed-out', { replace: true, state: { summary } });
    } catch {
      toast.error('Failed to sign out. Please try again.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const displayName = user?.displayName || 'Aarav Sharma';
  const institutionalId = user?.id || 'CS-2024-0418';

  const items: (DropdownItem | 'separator')[] = [
    {
      key: 'profile',
      label: 'My Profile',
      icon: <UserIcon />,
      onClick: () => navigate(getProfileRoute(user?.role)),
    },
    {
      key: 'settings',
      label: 'Settings',
      icon: <Settings />,
      onClick: () => navigate(getSettingsRoute(user?.role)),
    },
    'separator',
    {
      key: 'logout',
      label: 'Sign Out',
      icon: <LogOut />,
      danger: true,
      onClick: () => setLogoutDialogOpen(true),
    },
  ];

  return (
    <>
      <Dropdown
        align="right"
        contentClassName="w-60"
        items={items}
        trigger={
          <div className="flex items-center gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-hover)] px-2.5 py-1.5 transition-colors duration-150">
            <Avatar src={user?.photoURL} name={displayName} size="sm" />
            <div className="hidden md:flex flex-col items-start min-w-0 leading-tight">
              <span className="text-xs font-semibold text-[var(--color-text-primary)] truncate max-w-[130px]">
                {displayName}
              </span>
              <span className="text-[10px] font-mono text-[var(--color-text-secondary)] truncate max-w-[130px]">
                {institutionalId}
              </span>
            </div>
          </div>
        }
      />

      <ConfirmDialog
        isOpen={logoutDialogOpen}
        onClose={() => setLogoutDialogOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Sign Out"
        message="Are you sure you want to end your NEXORA session?"
        confirmLabel="Sign Out"
        cancelLabel="Cancel"
        danger
        isLoading={isLoggingOut}
        icon={<LogOut className="h-6 w-6" />}
      />
    </>
  );
};
