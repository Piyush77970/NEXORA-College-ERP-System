import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface QuickActionChipProps {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

export function QuickActionChip({
  label,
  icon,
  onClick,
  disabled = false,
  className,
}: QuickActionChipProps) {
  return (
    <motion.button
      type="button"
      whileHover={disabled ? undefined : { scale: 1.03, y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-primary)] transition-colors duration-150',
        'hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-primary)]/10 hover:text-[var(--color-primary)]',
        'focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
    >
      {icon && (
        <span className="flex shrink-0 items-center text-[var(--color-primary)]">
          {icon}
        </span>
      )}
      <span className="whitespace-nowrap">{label}</span>
    </motion.button>
  );
}

export default QuickActionChip;
