import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

type CardVariant = 'default' | 'elevated' | 'bordered' | 'glass';

interface CardProps extends Omit<HTMLMotionProps<'div'>, 'ref'> {
  variant?: CardVariant;
  hoverGlow?: boolean;
  noPadding?: boolean;
  children: React.ReactNode;
}

const variantClasses: Record<CardVariant, string> = {
  default:
    'bg-[var(--color-card)] border border-[var(--color-border)]',
  elevated:
    'bg-[var(--color-card)] border border-[var(--color-border)] shadow-lg shadow-black/5',
  bordered:
    'bg-[var(--color-card)] border-2 border-[var(--color-border)]',
  glass:
    'glass-effect border border-white/10',
};

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ variant = 'default', hoverGlow = false, noPadding = false, className, children, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        whileHover={hoverGlow ? { boxShadow: '0 0 20px rgba(var(--color-primary-rgb, 139 92 246), 0.15)' } : undefined}
        transition={{ duration: 0.25 }}
        className={cn(
          'rounded-2xl transition-colors duration-200',
          variantClasses[variant],
          hoverGlow && 'hover:border-[var(--color-primary)]/30',
          !noPadding && 'p-6',
          className,
        )}
        {...props}
      >
        {children}
      </motion.div>
    );
  },
);

Card.displayName = 'Card';

/* ── Card Header ─────────────────────────────────────────────────────── */
interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}

function CardHeader({ title, subtitle, action, className, children, ...props }: CardHeaderProps) {
  return (
    <div
      className={cn('flex items-start justify-between gap-4 mb-4', className)}
      {...props}
    >
      <div className="min-w-0 flex-1">
        {title && (
          <h3 className="text-lg font-semibold text-[var(--color-text-primary)] truncate font-display">
            {title}
          </h3>
        )}
        {subtitle && (
          <p className="text-sm text-[var(--color-text-secondary)] mt-0.5">{subtitle}</p>
        )}
        {children}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

CardHeader.displayName = 'CardHeader';

/* ── Card Content ────────────────────────────────────────────────────── */
interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

function CardContent({ className, children, ...props }: CardContentProps) {
  return (
    <div className={cn('', className)} {...props}>
      {children}
    </div>
  );
}

CardContent.displayName = 'CardContent';

/* ── Card Footer ─────────────────────────────────────────────────────── */
interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

function CardFooter({ className, children, ...props }: CardFooterProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 mt-4 pt-4 border-t border-[var(--color-border)]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

CardFooter.displayName = 'CardFooter';

export { Card, CardHeader, CardContent, CardFooter, type CardProps, type CardVariant };
export default Card;
