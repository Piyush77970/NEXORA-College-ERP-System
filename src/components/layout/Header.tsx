import { useState, useRef, useEffect, type FC } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Bell } from 'lucide-react';
import toast from 'react-hot-toast';
import ThemeToggle from '@/components/layout/ThemeToggle';
import { NotificationPanel } from '@/components/layout/NotificationPanel';
import { ProfileDropdown } from '@/components/layout/ProfileDropdown';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';
import type { Notification, UserRole } from '@/types';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Overview',
  '/dashboard/attendance': 'Attendance & Timetable',
  '/dashboard/timetable': 'Timetable',
  '/dashboard/fees': 'Fees & Finance',
  '/dashboard/examination': 'Exams & Gradebook',
  '/dashboard/notices': 'Notices',
  '/dashboard/academics': 'Campus Directory & Academics',
  '/dashboard/assignments': 'Assignments',
  '/dashboard/resources': 'Study Resources',
  '/dashboard/library': 'Library',
  '/dashboard/profile': 'My Profile',
  '/dashboard/settings': 'Settings',
  '/faculty': 'Faculty Overview',
  '/faculty/students': 'My Classes',
  '/faculty/attendance': 'Attendance Management',
  '/faculty/assignments': 'Assignments',
  '/faculty/resources': 'Resources',
  '/faculty/marks': 'Marks Entry',
  '/admin': 'Admin Overview',
  '/admin/accounts': 'Login IDs & Passwords',
  '/admin/students': 'Students',
  '/admin/faculty': 'Faculty',
  '/admin/departments': 'Departments',
  '/admin/fees': 'Fees & Finance',
  '/admin/notices': 'Notices',
  '/admin/reports': 'Reports & Analytics',
  '/admin/settings': 'System Settings',
};

const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-1',
    userId: 'current',
    title: 'End-Semester Exam Timetable Released',
    message: 'Finals start 08 Dec 2026. Download your hall ticket from Exams & Gradebook.',
    type: 'exam',
    read: false,
    link: '/dashboard/examination',
    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
  },
  {
    id: 'notif-2',
    userId: 'current',
    title: 'Fee Installment Due 15 Dec',
    message: 'Remaining balance of ₹18,500 for Semester VI is due on 15 Dec 2026.',
    type: 'fee',
    read: false,
    link: '/dashboard/fees',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'notif-3',
    userId: 'current',
    title: 'MA-302 Attendance Warning',
    message: 'Probability & Stats attendance is 73.3%, just below the 75% exam threshold.',
    type: 'attendance',
    read: false,
    link: '/dashboard/attendance',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
];

type PortalPill = 'student' | 'faculty' | 'admin' | 'parent';

const PORTAL_PILLS: { id: PortalPill; label: string; route: string }[] = [
  { id: 'student', label: 'Student', route: '/dashboard' },
  { id: 'faculty', label: 'Faculty', route: '/faculty' },
  { id: 'admin', label: 'Admin', route: '/admin' },
  { id: 'parent', label: 'Parent', route: '/dashboard' },
];

function mapRoleToPill(role?: UserRole): PortalPill {
  if (role === 'faculty' || role === 'hod') return 'faculty';
  if (
    role === 'admin' ||
    role === 'principal' ||
    role === 'accountant' ||
    role === 'librarian' ||
    role === 'placement_officer'
  ) {
    return 'admin';
  }
  if (role === 'parent') return 'parent';
  return 'student';
}

export interface HeaderProps {
  onMenuClick: () => void;
}

export const Header: FC<HeaderProps> = ({ onMenuClick }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isFirebaseReady, switchDemoPortal } = useAuthStore();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const notificationRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activePortal = mapRoleToPill(user?.role);

  useEffect(() => {
    if (!notificationsOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setNotificationsOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [notificationsOpen]);

  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handlePortalSwitch = (pill: (typeof PORTAL_PILLS)[number]) => {
    if (pill.id === activePortal) return;
    if (isFirebaseReady) {
      toast.error('Portal switching is restricted to your server-verified role.');
      return;
    }
    const switched = switchDemoPortal(pill.id);
    if (switched) {
      toast.success(`Switched to ${pill.label} portal preview`);
      navigate(pill.route);
    }
  };

  const pageTitle = PAGE_TITLES[location.pathname] || 'Overview';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)]/90 px-4 sm:px-6 backdrop-blur-md">
      {/* Left: Hamburger + Page Title + Term Pill */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>

        <h2 className="font-display text-base sm:text-lg font-bold text-[var(--color-text-primary)] truncate">
          {pageTitle}
        </h2>
        <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
          Fall 2026
        </span>
      </div>

      {/* Right: Role Switcher Pills + ThemeToggle + Notifications + Profile */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <div className="hidden xl:flex items-center gap-1 p-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
          {PORTAL_PILLS.map((pill) => {
            const active = activePortal === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => handlePortalSwitch(pill)}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                  active
                    ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)] shadow-sm'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]',
                )}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <ThemeToggle />

        <div ref={notificationRef} className="relative">
          <button
            type="button"
            onClick={() => setNotificationsOpen((prev) => !prev)}
            aria-label="Toggle notifications"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--color-error)] px-1 text-[10px] font-bold text-white shadow-sm">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          <NotificationPanel
            isOpen={notificationsOpen}
            onClose={() => setNotificationsOpen(false)}
            notifications={notifications}
            onMarkAsRead={handleMarkAsRead}
            onMarkAllAsRead={handleMarkAllAsRead}
          />
        </div>

        <ProfileDropdown />
      </div>
    </header>
  );
};

export default Header;
