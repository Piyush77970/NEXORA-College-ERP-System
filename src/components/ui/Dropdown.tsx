import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

/* ── Types ───────────────────────────────────────────────────────────── */
interface DropdownItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  danger?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

interface DropdownProps {
  trigger: React.ReactNode;
  items: (DropdownItem | 'separator')[];
  align?: 'left' | 'right';
  className?: string;
  contentClassName?: string;
}

const dropdownVariants = {
  hidden: { opacity: 0, scale: 0.95, y: -4 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring' as const, stiffness: 500, damping: 30 } },
  exit: { opacity: 0, scale: 0.95, y: -4, transition: { duration: 0.12 } },
};

/* ── Dropdown ────────────────────────────────────────────────────────── */
function Dropdown({ trigger, items, align = 'right', className, contentClassName }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        close();
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') close();
    }
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, close]);

  return (
    <div ref={containerRef} className={cn('relative inline-block', className)}>
      {/* Trigger */}
      <div onClick={() => setOpen((v) => !v)} className="cursor-pointer" role="button" tabIndex={0}>
        {trigger}
      </div>

      {/* Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn(
              'absolute z-50 mt-2 min-w-[180px] py-1.5',
              'bg-[var(--color-card)] border border-[var(--color-border)]',
              'rounded-xl shadow-xl shadow-black/15',
              'overflow-hidden',
              align === 'right' ? 'right-0' : 'left-0',
              contentClassName,
            )}
          >
            {items.map((item, idx) => {
              if (item === 'separator') {
                return (
                  <div
                    key={`sep-${idx}`}
                    className="my-1.5 mx-2 border-t border-[var(--color-border)]"
                  />
                );
              }

              return (
                <button
                  key={item.key}
                  disabled={item.disabled}
                  onClick={() => {
                    item.onClick?.();
                    close();
                  }}
                  className={cn(
                    'w-full flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium',
                    'transition-colors duration-150',
                    'disabled:opacity-50 disabled:cursor-not-allowed',
                    item.danger
                      ? 'text-[var(--color-error)] hover:bg-[var(--color-error)]/10'
                      : 'text-[var(--color-text-primary)] hover:bg-[var(--color-hover)]',
                  )}
                >
                  {item.icon && (
                    <span className="shrink-0 [&_svg]:h-4 [&_svg]:w-4">{item.icon}</span>
                  )}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

Dropdown.displayName = 'Dropdown';

export { Dropdown, type DropdownProps, type DropdownItem };
export default Dropdown;
