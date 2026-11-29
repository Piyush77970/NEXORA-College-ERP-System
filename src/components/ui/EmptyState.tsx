import React from 'react';
import { motion } from 'framer-motion';
import { Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button, type ButtonVariant } from '@/components/ui/Button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  actionVariant?: ButtonVariant;
  actionIcon?: React.ReactNode;
  onAction?: () => void;
  action?: React.ReactNode | { label: string; onClick: () => void };
  className?: string;
  children?: React.ReactNode;
}

function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionVariant = 'primary',
  actionIcon,
  onAction,
  action,
  className,
  children,
}: EmptyStateProps) {
  const isActionObj =
    action !== null &&
    typeof action === 'object' &&
    'label' in action &&
    'onClick' in action;
  const resolvedLabel = actionLabel ?? (isActionObj ? action.label : undefined);
  const resolvedOnAction = onAction ?? (isActionObj ? action.onClick : undefined);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={cn(
        'flex flex-col items-center justify-center py-16 px-6 text-center',
        className,
      )}
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]">
        {icon || <Inbox className="h-8 w-8" />}
      </div>
      <h3 className="text-lg font-semibold text-[var(--color-text-primary)] font-display mb-1">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-[var(--color-text-secondary)] max-w-sm mb-6">
          {description}
        </p>
      )}
      {resolvedLabel && resolvedOnAction ? (
        <Button
          variant={actionVariant}
          onClick={resolvedOnAction}
          leftIcon={actionIcon}
        >
          {resolvedLabel}
        </Button>
      ) : (
        !isActionObj && action
      )}
      {children}
    </motion.div>
  );
}

EmptyState.displayName = 'EmptyState';

export { EmptyState, type EmptyStateProps };
export default EmptyState;
