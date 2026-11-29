import React, { useState } from 'react';
import { cn, getInitials } from '@/lib/utils';

/* ── Types ───────────────────────────────────────────────────────────── */
type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  name?: string;
  size?: AvatarSize;
  online?: boolean;
  className?: string;
}

interface AvatarGroupProps {
  children: React.ReactNode;
  max?: number;
  size?: AvatarSize;
  className?: string;
}

/* ── Size maps ───────────────────────────────────────────────────────── */
const sizeClasses: Record<AvatarSize, string> = {
  xs: 'h-6 w-6 text-[9px]',
  sm: 'h-8 w-8 text-[10px]',
  md: 'h-10 w-10 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-16 w-16 text-base',
};

const statusSizeClasses: Record<AvatarSize, string> = {
  xs: 'h-1.5 w-1.5 border',
  sm: 'h-2 w-2 border',
  md: 'h-2.5 w-2.5 border-2',
  lg: 'h-3 w-3 border-2',
  xl: 'h-4 w-4 border-2',
};

const statusPositionClasses: Record<AvatarSize, string> = {
  xs: 'bottom-0 right-0',
  sm: 'bottom-0 right-0',
  md: 'bottom-0 right-0',
  lg: 'bottom-0.5 right-0.5',
  xl: 'bottom-0.5 right-0.5',
};

const bgColors = [
  'bg-[var(--color-primary)]',
  'bg-[var(--color-cyan)]',
  'bg-[var(--color-success)]',
  'bg-[var(--color-warning)]',
  'bg-[var(--color-error)]',
];

function getColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return bgColors[Math.abs(hash) % bgColors.length];
}

/* ── Avatar ──────────────────────────────────────────────────────────── */
function Avatar({
  src,
  alt,
  name = '',
  size = 'md',
  online,
  className,
  ...props
}: AvatarProps) {
  const [imgError, setImgError] = useState(false);
  const showImage = src && !imgError;
  const initials = getInitials(name || alt || '?');

  return (
    <div
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none',
        !showImage && getColor(name || 'U'),
        !showImage && 'text-white',
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt || name}
          onError={() => setImgError(true)}
          className="h-full w-full rounded-full object-cover"
        />
      ) : (
        <span className="leading-none">{initials}</span>
      )}

      {online !== undefined && (
        <span
          className={cn(
            'absolute rounded-full border-[var(--color-card)]',
            online ? 'bg-[var(--color-success)]' : 'bg-[var(--color-text-secondary)]/40',
            statusSizeClasses[size],
            statusPositionClasses[size],
          )}
        />
      )}
    </div>
  );
}

Avatar.displayName = 'Avatar';

/* ── AvatarGroup ─────────────────────────────────────────────────────── */
function AvatarGroup({ children, max = 4, size = 'md', className }: AvatarGroupProps) {
  const childArray = React.Children.toArray(children);
  const visible = childArray.slice(0, max);
  const remaining = childArray.length - max;

  return (
    <div className={cn('flex items-center -space-x-2', className)}>
      {visible.map((child, idx) => (
        <div
          key={idx}
          className="ring-2 ring-[var(--color-card)] rounded-full"
        >
          {React.isValidElement<AvatarProps>(child)
            ? React.cloneElement(child, { size })
            : child}
        </div>
      ))}
      {remaining > 0 && (
        <div
          className={cn(
            'inline-flex items-center justify-center rounded-full',
            'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]',
            'ring-2 ring-[var(--color-card)] font-semibold',
            sizeClasses[size],
          )}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}

AvatarGroup.displayName = 'AvatarGroup';

export { Avatar, AvatarGroup, type AvatarProps, type AvatarGroupProps, type AvatarSize };
export default Avatar;
