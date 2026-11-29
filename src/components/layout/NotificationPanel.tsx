import { type FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  FileText,
  CalendarCheck,
  GraduationCap,
  CreditCard,
  Megaphone,
  FolderOpen,
  CheckCheck,
  type LucideIcon,
} from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn, formatDate } from '@/lib/utils';
import type { Notification } from '@/types';

export interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
}

const typeIconMap: Record<Notification['type'], { icon: LucideIcon; colorClass: string }> = {
  assignment: {
    icon: FileText,
    colorClass: 'bg-[var(--color-primary)]/15 text-[var(--color-primary)]',
  },
  attendance: {
    icon: CalendarCheck,
    colorClass: 'bg-[var(--color-warning)]/15 text-[var(--color-warning)]',
  },
  exam: {
    icon: GraduationCap,
    colorClass: 'bg-[var(--color-cyan)]/15 text-[var(--color-cyan)]',
  },
  fee: {
    icon: CreditCard,
    colorClass: 'bg-[var(--color-success)]/15 text-[var(--color-success)]',
  },
  notice: {
    icon: Megaphone,
    colorClass: 'bg-[var(--color-error)]/15 text-[var(--color-error)]',
  },
  resource: {
    icon: FolderOpen,
    colorClass: 'bg-[var(--color-primary)]/15 text-[var(--color-primary)]',
  },
  general: {
    icon: Bell,
    colorClass: 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]',
  },
};

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(isoDate);
}

export const NotificationPanel: FC<NotificationPanelProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
}) => {
  const navigate = useNavigate();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      onMarkAsRead(notification.id);
    }
    if (notification.link) {
      navigate(notification.link);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: -6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -6 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-label="Notifications"
          className={cn(
            'absolute right-0 mt-2 w-80 sm:w-96 z-50',
            'rounded-2xl border border-[var(--color-border)]',
            'bg-[var(--color-card)] shadow-2xl shadow-black/20 overflow-hidden',
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)]">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[var(--color-text-primary)] font-display">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <span className="inline-flex items-center justify-center rounded-full bg-[var(--color-primary)]/15 px-2 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]">
                  {unreadCount} new
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllAsRead}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] transition-colors cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all as read
              </button>
            )}
          </div>

          {/* Notification List */}
          <div className="max-h-96 overflow-y-auto divide-y divide-[var(--color-border)]">
            {notifications.length === 0 ? (
              <EmptyState
                icon={<Bell className="h-7 w-7" />}
                title="All caught up!"
                description="You have no new notifications right now."
                className="py-10 px-4"
              />
            ) : (
              notifications.map((notification) => {
                const { icon: Icon, colorClass } = typeIconMap[notification.type];

                return (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() => handleNotificationClick(notification)}
                    className={cn(
                      'w-full flex items-start gap-3 px-4 py-3.5 text-left transition-colors duration-150 cursor-pointer',
                      notification.read
                        ? 'hover:bg-[var(--color-hover)]/60'
                        : 'bg-[var(--color-primary)]/[0.04] hover:bg-[var(--color-primary)]/[0.08]',
                    )}
                  >
                    <div
                      className={cn(
                        'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                        colorClass,
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={cn(
                            'text-xs font-semibold truncate',
                            notification.read
                              ? 'text-[var(--color-text-secondary)]'
                              : 'text-[var(--color-text-primary)]',
                          )}
                        >
                          {notification.title}
                        </p>
                        {!notification.read && (
                          <span
                            className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--color-primary)]"
                            aria-label="Unread"
                          />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--color-text-secondary)] line-clamp-2">
                        {notification.message}
                      </p>
                      <span className="mt-1.5 block text-[10px] font-medium text-[var(--color-text-secondary)]/80">
                        {formatRelativeTime(notification.createdAt)}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NotificationPanel;
