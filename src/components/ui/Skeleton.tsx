import React from 'react';
import { cn } from '@/lib/utils';

/* ── Types ───────────────────────────────────────────────────────────── */
type SkeletonVariant = 'text' | 'circle' | 'rect' | 'card';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant;
  width?: string | number;
  height?: string | number;
  lines?: number;
  className?: string;
}

/* ── Variant dimension defaults ──────────────────────────────────────── */
const variantDefaults: Record<SkeletonVariant, { w: string; h: string; rounded: string }> = {
  text: { w: '100%', h: '0.875rem', rounded: 'rounded-md' },
  circle: { w: '2.5rem', h: '2.5rem', rounded: 'rounded-full' },
  rect: { w: '100%', h: '8rem', rounded: 'rounded-xl' },
  card: { w: '100%', h: '10rem', rounded: 'rounded-2xl' },
};

/* ── Pulse keyframes are in Tailwind's animate-pulse ─────────────────── */

/* ── Skeleton ────────────────────────────────────────────────────────── */
function Skeleton({
  variant = 'text',
  width,
  height,
  lines = 1,
  className,
  style,
  ...props
}: SkeletonProps) {
  const defaults = variantDefaults[variant];

  const resolvedW = width !== undefined ? (typeof width === 'number' ? `${width}px` : width) : defaults.w;
  const resolvedH = height !== undefined ? (typeof height === 'number' ? `${height}px` : height) : defaults.h;

  /* Multi-line text skeleton */
  if (variant === 'text' && lines > 1) {
    return (
      <div className={cn('flex flex-col gap-2', className)} {...props}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'animate-pulse bg-[var(--color-surface-secondary)]',
              defaults.rounded,
            )}
            style={{
              width: i === lines - 1 ? '60%' : resolvedW,
              height: resolvedH,
              ...style,
            }}
          />
        ))}
      </div>
    );
  }

  /* Card skeleton with header + body areas */
  if (variant === 'card') {
    return (
      <div
        className={cn(
          'animate-pulse bg-[var(--color-surface-secondary)] p-6',
          defaults.rounded,
          className,
        )}
        style={{ width: resolvedW, height: resolvedH, ...style }}
        {...props}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 rounded-full bg-[var(--color-border)]" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/3 rounded bg-[var(--color-border)]" />
            <div className="h-2.5 w-1/2 rounded bg-[var(--color-border)]" />
          </div>
        </div>
        <div className="space-y-2.5">
          <div className="h-2.5 w-full rounded bg-[var(--color-border)]" />
          <div className="h-2.5 w-5/6 rounded bg-[var(--color-border)]" />
          <div className="h-2.5 w-2/3 rounded bg-[var(--color-border)]" />
        </div>
      </div>
    );
  }

  /* Single element (text, circle, rect) */
  return (
    <div
      className={cn(
        'animate-pulse bg-[var(--color-surface-secondary)]',
        defaults.rounded,
        className,
      )}
      style={{ width: resolvedW, height: resolvedH, ...style }}
      {...props}
    />
  );
}

Skeleton.displayName = 'Skeleton';

export { Skeleton, type SkeletonProps, type SkeletonVariant };
export default Skeleton;
