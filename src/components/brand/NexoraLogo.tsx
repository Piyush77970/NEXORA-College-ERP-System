import { type FC } from 'react';
import { cn } from '@/lib/utils';

type LogoSize = 'sm' | 'md' | 'lg' | 'xl';

interface NexoraLogoProps {
  size?: LogoSize;
  showText?: boolean;
  showTagline?: boolean;
  className?: string;
}

const sizeConfig: Record<
  LogoSize,
  { box: string; imgPad: string; text: string; subtitle: string; tagline: string; gap: string }
> = {
  sm: {
    box: 'h-7 w-7 rounded-lg',
    imgPad: 'p-0.5',
    text: 'text-sm',
    subtitle: 'text-[10px]',
    tagline: 'text-[8px]',
    gap: 'gap-2',
  },
  md: {
    box: 'h-9 w-9 rounded-xl',
    imgPad: 'p-0.5',
    text: 'text-base',
    subtitle: 'text-[11px]',
    tagline: 'text-[9px]',
    gap: 'gap-2.5',
  },
  lg: {
    box: 'h-12 w-12 rounded-2xl',
    imgPad: 'p-1',
    text: 'text-xl',
    subtitle: 'text-xs',
    tagline: 'text-[10px]',
    gap: 'gap-3',
  },
  xl: {
    box: 'h-16 w-16 rounded-2xl',
    imgPad: 'p-1.5',
    text: 'text-2xl',
    subtitle: 'text-sm',
    tagline: 'text-xs',
    gap: 'gap-3.5',
  },
};

const NexoraLogo: FC<NexoraLogoProps> = ({
  size = 'md',
  showText = false,
  showTagline = false,
  className,
}) => {
  const config = sizeConfig[size];

  return (
    <div className={cn('inline-flex items-center', config.gap, className)}>
      {/* User's NEXORA Graduation-Cap & Circuit-N Logo Mark inside crisp rounded badge */}
      <div
        className={cn(
          config.box,
          config.imgPad,
          'shrink-0 bg-white flex items-center justify-center overflow-hidden',
          'shadow-sm ring-1 ring-slate-200/90 dark:ring-white/15',
        )}
      >
        <img
          src="/nexora-logo.jpg"
          alt="NEXORA Logo"
          className="h-full w-full object-contain scale-110"
          draggable={false}
        />
      </div>

      {/* Wordmark */}
      {showText && (
        <div className="flex flex-col justify-center min-w-0 text-left">
          <span
            className={cn(
              config.text,
              'font-display font-bold tracking-tight leading-none text-[var(--color-text-primary)]',
            )}
          >
            NEXORA
          </span>
          <span
            className={cn(
              config.subtitle,
              'font-medium leading-tight mt-0.5 text-[var(--color-text-secondary)]',
            )}
          >
            College ERP
          </span>
          {showTagline && (
            <span
              className={cn(
                config.tagline,
                'tracking-[0.16em] uppercase mt-0.5 text-[var(--color-text-secondary)] opacity-75',
              )}
            >
              Learn &bull; Manage &bull; Grow
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export { NexoraLogo };
export default NexoraLogo;
