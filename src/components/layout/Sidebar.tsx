import { useState, useEffect, type FC } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  LayoutDashboard,
  User as UserIcon,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  FileText,
  FolderOpen,
  CreditCard,
  Library,
  Bell,
  CalendarDays,
  Settings,
  Users,
  Building2,
  BarChart3,
  Award,
  KeyRound,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
  type LucideIcon,
} from 'lucide-react';
import { NexoraLogo } from '@/components/brand/NexoraLogo';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useAuthStore } from '@/stores/authStore';
import { useStudentStore } from '@/stores/studentStore';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  badge?: number;
  section?: 'primary' | 'secondary';
}

const STUDENT_NAV_ITEMS: NavItem[] = [
  { label: 'Overview', path: '/dashboard', icon: LayoutDashboard, section: 'primary' },
  { label: 'Attendance & Timetable', path: '/dashboard/attendance', icon: CalendarCheck, section: 'primary' },
  { label: 'Fees & Finance', path: '/dashboard/fees', icon: CreditCard, section: 'primary' },
  { label: 'Exams & Gradebook', path: '/dashboard/examination', icon: GraduationCap, section: 'primary' },
  { label: 'Notices', path: '/dashboard/notices', icon: Bell, badge: 3, section: 'primary' },
  { label: 'Campus Directory', path: '/dashboard/academics', icon: Building2, section: 'primary' },
  // Secondary academic & personal tools
  { label: 'Timetable', path: '/dashboard/timetable', icon: CalendarDays, section: 'secondary' },
  { label: 'Assignments', path: '/dashboard/assignments', icon: FileText, section: 'secondary' },
  { label: 'Resources', path: '/dashboard/resources', icon: FolderOpen, section: 'secondary' },
  { label: 'Library', path: '/dashboard/library', icon: Library, section: 'secondary' },
  { label: 'My Profile', path: '/dashboard/profile', icon: UserIcon, section: 'secondary' },
  { label: 'Settings', path: '/dashboard/settings', icon: Settings, section: 'secondary' },
];

const FACULTY_NAV_ITEMS: NavItem[] = [
  { label: 'Overview', path: '/faculty', icon: LayoutDashboard, section: 'primary' },
  { label: 'My Classes', path: '/faculty/students', icon: Users, section: 'primary' },
  { label: 'Attendance', path: '/faculty/attendance', icon: CalendarCheck, section: 'primary' },
  { label: 'Assignments', path: '/faculty/assignments', icon: FileText, section: 'primary' },
  { label: 'Resources', path: '/faculty/resources', icon: FolderOpen, section: 'primary' },
  { label: 'Marks Entry', path: '/faculty/marks', icon: Award, section: 'primary' },
];

const ADMIN_NAV_ITEMS: NavItem[] = [
  { label: 'Overview', path: '/admin', icon: LayoutDashboard, section: 'primary' },
  { label: 'Login & Accounts', path: '/admin/accounts', icon: KeyRound, section: 'primary' },
  { label: 'Students', path: '/admin/students', icon: GraduationCap, section: 'primary' },
  { label: 'Faculty', path: '/admin/faculty', icon: Users, section: 'primary' },
  { label: 'Departments', path: '/admin/departments', icon: Building2, section: 'primary' },
  { label: 'Fees & Finance', path: '/admin/fees', icon: CreditCard, section: 'primary' },
  { label: 'Notices', path: '/admin/notices', icon: Bell, section: 'primary' },
  { label: 'Reports', path: '/admin/reports', icon: BarChart3, section: 'secondary' },
  { label: 'Settings', path: '/admin/settings', icon: Settings, section: 'secondary' },
];

const SIDEBAR_COLLAPSED_KEY = 'nexora-sidebar-collapsed';

function getNavItemsForRole(role?: UserRole): NavItem[] {
  if (role === 'faculty' || role === 'hod') return FACULTY_NAV_ITEMS;
  if (
    role === 'admin' ||
    role === 'principal' ||
    role === 'accountant' ||
    role === 'librarian' ||
    role === 'placement_officer'
  ) {
    return ADMIN_NAV_ITEMS;
  }
  return STUDENT_NAV_ITEMS;
}

export interface SidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export const Sidebar: FC<SidebarProps> = ({
  collapsed: controlledCollapsed,
  onToggleCollapse,
  mobileOpen = false,
  onMobileClose,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const unreadNotifs = useStudentStore((s) => s.notifications.filter((n) => !n.read).length);

  const [internalCollapsed, setInternalCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isCollapsed = controlledCollapsed ?? internalCollapsed;

  const handleToggleCollapse = () => {
    if (onToggleCollapse) {
      onToggleCollapse();
    } else {
      setInternalCollapsed((prev) => {
        const next = !prev;
        try {
          localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
        } catch {
          // Ignore
        }
        return next;
      });
    }
  };

  useEffect(() => {
    onMobileClose?.();
  }, [location.pathname, onMobileClose]);

  const navItems = getNavItemsForRole(user?.role);
  const primaryItems = navItems.filter((i) => i.section !== 'secondary');
  const secondaryItems = navItems.filter((i) => i.section === 'secondary');

  const isRouteActive = (path: string): boolean => {
    if (path === '/dashboard' || path === '/faculty' || path === '/admin') {
      return location.pathname === path;
    }
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    onMobileClose?.();
  };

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

  const renderNavItem = (item: NavItem, compact: boolean) => {
    const Icon = item.icon;
    const active = isRouteActive(item.path);
    const badgeCount =
      item.label === 'Notices' ? (unreadNotifs > 0 ? unreadNotifs : item.badge) : item.badge;

    return (
      <button
        key={item.path}
        type="button"
        onClick={() => handleNavigate(item.path)}
        title={compact ? item.label : undefined}
        className={cn(
          'group relative w-full flex items-center rounded-xl text-[13px] font-medium transition-all duration-150 cursor-pointer',
          compact ? 'justify-center p-2.5' : 'justify-between gap-2.5 px-3 py-2',
          active
            ? 'bg-[var(--color-nav-active-bg)] text-[var(--color-nav-active-text)] font-semibold'
            : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-hover)]',
        )}
      >
        <span className={cn('flex items-center min-w-0', compact ? '' : 'gap-2.5')}>
          <Icon className="h-4 w-4 shrink-0" />
          {!compact && <span className="truncate">{item.label}</span>}
        </span>
        {!compact && badgeCount && badgeCount > 0 ? (
          <span
            className={cn(
              'px-1.5 py-0.5 text-[10px] font-bold rounded-full leading-none',
              active
                ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                : 'bg-[var(--color-primary)]/15 text-[var(--color-primary)]',
            )}
          >
            {badgeCount}
          </span>
        ) : null}
      </button>
    );
  };

  const renderSidebarContent = (compact: boolean, isMobile = false) => (
    <div className="flex h-full flex-col bg-[var(--color-sidebar)] border-r border-[var(--color-border)] select-none">
      {/* Top Brand Header */}
      <div
        className={cn(
          'flex h-16 items-center border-b border-[var(--color-border)] shrink-0',
          compact ? 'justify-center px-3' : 'justify-between px-4',
        )}
      >
        <button
          type="button"
          onClick={() => handleNavigate(navItems[0]?.path || '/dashboard')}
          className="flex items-center focus:outline-none cursor-pointer"
          aria-label="NEXORA Home"
        >
          <NexoraLogo size={compact ? 'sm' : 'md'} showText={!compact} />
        </button>

        {isMobile ? (
          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          !compact && (
            <button
              type="button"
              onClick={handleToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="p-1.5 rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )
        )}
      </div>

      {/* Expand button when collapsed */}
      {!isMobile && compact && (
        <div className="flex justify-center pt-3 pb-1">
          <button
            type="button"
            onClick={handleToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="p-1.5 rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] border border-[var(--color-border)] transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation List */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {primaryItems.map((item) => renderNavItem(item, compact))}

        {secondaryItems.length > 0 && (
          <div className="pt-3 mt-3 border-t border-[var(--color-border)] space-y-1">
            {!compact && (
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                Academic Tools
              </p>
            )}
            {secondaryItems.map((item) => renderNavItem(item, compact))}
          </div>
        )}
      </nav>

      {/* Bottom Term Card & Sign Out */}
      <div className="border-t border-[var(--color-border)] p-3 space-y-2 shrink-0">
        {!compact && (
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/60 px-3 py-2.5">
            <p className="text-xs font-semibold text-[var(--color-text-primary)]">
              Semester VI &bull; 2026-27
            </p>
            <p className="text-[11px] text-[var(--color-text-secondary)] mt-0.5 truncate">
              B.Tech Computer Science &bull; Week 11
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => setLogoutDialogOpen(true)}
          title="Sign out"
          className={cn(
            'w-full flex items-center rounded-xl text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-error)] hover:bg-[var(--color-error)]/10 transition-colors cursor-pointer',
            compact ? 'justify-center p-2.5' : 'gap-2.5 px-3 py-2',
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!compact && <span>Sign out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          'hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:block transition-all duration-300 ease-in-out',
          isCollapsed ? 'w-[76px]' : 'w-[248px]',
        )}
      >
        {renderSidebarContent(isCollapsed, false)}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onMobileClose}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              className="fixed inset-y-0 left-0 w-[264px] max-w-[85vw] z-50 shadow-2xl"
            >
              {renderSidebarContent(false, true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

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

export default Sidebar;
