import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

/* ── Types ───────────────────────────────────────────────────────────── */
type ProgressColor = 'primary' | 'success' | 'warning' | 'error' | 'cyan';
type ProgressSize = 'sm' | 'md' | 'lg';

interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showPercentage?: boolean;
  color?: ProgressColor;
  size?: ProgressSize;
  className?: string;
  animated?: boolean;
}

interface CircularProgressProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  color?: ProgressColor;
  showPercentage?: boolean;
  label?: string;
  className?: string;
}

/* ── Color map ───────────────────────────────────────────────────────── */
const colorClasses: Record<ProgressColor, string> = {
  primary: 'bg-[var(--color-primary)]',
  success: 'bg-[var(--color-success)]',
  warning: 'bg-[var(--color-warning)]',
  error: 'bg-[var(--color-error)]',
  cyan: 'bg-[var(--color-cyan)]',
};

const strokeColors: Record<ProgressColor, string> = {
  primary: 'var(--color-primary)',
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  error: 'var(--color-error)',
  cyan: 'var(--color-cyan)',
};

const sizeClasses: Record<ProgressSize, string> = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
};

/* ── Linear ProgressBar ──────────────────────────────────────────────── */
function ProgressBar({
  value,
  max = 100,
  label,
  showPercentage = false,
  color = 'primary',
  size = 'md',
  className,
  animated = true,
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={cn('w-full', className)}>
      {(label || showPercentage) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && (
            <span className="text-sm font-medium text-[var(--color-text-primary)]">{label}</span>
          )}
          {showPercentage && (
            <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
              {Math.round(pct)}%
            </span>
          )}
        </div>
      )}
      <div
        className={cn(
          'w-full overflow-hidden rounded-full bg-[var(--color-surface-secondary)]',
          sizeClasses[size],
        )}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <motion.div
          className={cn('h-full rounded-full', colorClasses[color])}
          initial={animated ? { width: 0 } : false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

ProgressBar.displayName = 'ProgressBar';

/* ── Circular Progress ───────────────────────────────────────────────── */
function CircularProgress({
  value,
  max = 100,
  size: circleSize = 80,
  strokeWidth = 6,
  color = 'primary',
  showPercentage = true,
  label,
  className,
}: CircularProgressProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const radius = (circleSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className={cn('inline-flex flex-col items-center gap-1.5', className)}>
      <div className="relative" style={{ width: circleSize, height: circleSize }}>
        <svg
          width={circleSize}
          height={circleSize}
          viewBox={`0 0 ${circleSize} ${circleSize}`}
          className="-rotate-90"
        >
          {/* Background track */}
          <circle
            cx={circleSize / 2}
            cy={circleSize / 2}
            r={radius}
            fill="none"
            stroke="var(--color-surface-secondary)"
            strokeWidth={strokeWidth}
          />
          {/* Progress arc */}
          <motion.circle
            cx={circleSize / 2}
            cy={circleSize / 2}
            r={radius}
            fill="none"
            stroke={strokeColors[color]}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </svg>
        {showPercentage && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-bold text-[var(--color-text-primary)]">
              {Math.round(pct)}%
            </span>
          </div>
        )}
      </div>
      {label && (
        <span className="text-xs font-medium text-[var(--color-text-secondary)]">{label}</span>
      )}
    </div>
  );
}

CircularProgress.displayName = 'CircularProgress';

export {
  ProgressBar,
  CircularProgress,
  type ProgressBarProps,
  type CircularProgressProps,
  type ProgressColor,
  type ProgressSize,
};
export default ProgressBar;
