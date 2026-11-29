import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Search, X, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

/* ── Types ───────────────────────────────────────────────────────────── */
interface SelectOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface SelectProps {
  options: SelectOption[];
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  helperText?: string;
  searchable?: boolean;
  multi?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
  containerClassName?: string;
}

const dropdownVariants = {
  hidden: { opacity: 0, y: -4, scaleY: 0.95 },
  visible: { opacity: 1, y: 0, scaleY: 1, transition: { type: 'spring' as const, stiffness: 500, damping: 32 } },
  exit: { opacity: 0, y: -4, scaleY: 0.95, transition: { duration: 0.1 } },
};

/* ── Select ──────────────────────────────────────────────────────────── */
function Select({
  options,
  value,
  onChange,
  placeholder = 'Select…',
  label,
  error,
  helperText,
  searchable = false,
  multi = false,
  disabled = false,
  fullWidth = true,
  className,
  containerClassName,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  /* Normalise value */
  const selected: string[] = useMemo(() => {
    if (value === undefined) return [];
    return Array.isArray(value) ? value : [value];
  }, [value]);

  /* Filtered list */
  const filtered = useMemo(() => {
    if (!search) return options;
    const q = search.toLowerCase();
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, search]);

  /* Close on outside click / Escape */
  const close = useCallback(() => {
    setOpen(false);
    setSearch('');
  }, []);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) close();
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

  /* Auto-focus search */
  useEffect(() => {
    if (open && searchable) {
      requestAnimationFrame(() => searchRef.current?.focus());
    }
  }, [open, searchable]);

  /* Handlers */
  const toggle = () => {
    if (disabled) return;
    setOpen((v) => !v);
  };

  const handleSelect = (optionValue: string) => {
    if (multi) {
      const next = selected.includes(optionValue)
        ? selected.filter((v) => v !== optionValue)
        : [...selected, optionValue];
      onChange?.(next);
    } else {
      onChange?.(optionValue);
      close();
    }
  };

  const removeTag = (val: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (multi) {
      onChange?.(selected.filter((v) => v !== val));
    }
  };

  /* Display value */
  const displayLabel = useMemo(() => {
    if (selected.length === 0) return null;
    if (!multi) {
      return options.find((o) => o.value === selected[0])?.label ?? selected[0];
    }
    return null; // multi uses chips
  }, [selected, multi, options]);

  const inputId = label ? `select-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined;

  return (
    <div ref={containerRef} className={cn('relative', fullWidth && 'w-full', containerClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5 pl-0.5"
        >
          {label}
        </label>
      )}

      {/* Trigger */}
      <button
        id={inputId}
        type="button"
        onClick={toggle}
        disabled={disabled}
        className={cn(
          'w-full flex items-center gap-2 min-h-[2.75rem] px-4 py-2 text-sm font-medium text-left',
          'bg-[var(--color-input-bg)] border rounded-xl',
          'transition-all duration-200',
          'focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)]',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          error
            ? 'border-[var(--color-error)] focus:ring-[var(--color-error)]/40'
            : 'border-[var(--color-border)]',
          open && !error && 'ring-2 ring-[var(--color-primary)]/40 border-[var(--color-primary)]',
          className,
        )}
      >
        <div className="flex-1 flex flex-wrap items-center gap-1.5 min-w-0">
          {multi && selected.length > 0
            ? selected.map((val) => {
                const opt = options.find((o) => o.value === val);
                return (
                  <span
                    key={val}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-md bg-[var(--color-primary)]/15 text-[var(--color-primary)]"
                  >
                    {opt?.label ?? val}
                    <button
                      type="button"
                      onClick={(e) => removeTag(val, e)}
                      className="hover:text-[var(--color-primary-dark)] transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                );
              })
            : displayLabel
              ? <span className="text-[var(--color-text-primary)] truncate">{displayLabel}</span>
              : <span className="text-[var(--color-text-secondary)]/50 truncate">{placeholder}</span>}
        </div>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-[var(--color-text-secondary)] transition-transform duration-200',
            open && 'rotate-180',
          )}
        />
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute z-50 mt-1.5 w-full bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl shadow-xl shadow-black/15 overflow-hidden origin-top"
          >
            {searchable && (
              <div className="p-2 border-b border-[var(--color-border)]">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--color-text-secondary)]" />
                  <input
                    ref={searchRef}
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search options…"
                    className="w-full pl-8 pr-3 py-1.5 text-sm bg-[var(--color-input-bg)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/50 focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]/40"
                  />
                </div>
              </div>
            )}

            <div className="max-h-60 overflow-y-auto py-1.5">
              {filtered.length === 0 ? (
                <div className="px-4 py-6 text-center text-sm text-[var(--color-text-secondary)]">
                  No options found
                </div>
              ) : (
                filtered.map((opt) => {
                  const isSelected = selected.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={opt.disabled}
                      onClick={() => handleSelect(opt.value)}
                      className={cn(
                        'w-full flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium',
                        'transition-colors duration-150',
                        'disabled:opacity-40 disabled:cursor-not-allowed',
                        isSelected
                          ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]'
                          : 'text-[var(--color-text-primary)] hover:bg-[var(--color-hover)]',
                      )}
                    >
                      {opt.icon && (
                        <span className="shrink-0 [&_svg]:h-4 [&_svg]:w-4">{opt.icon}</span>
                      )}
                      <span className="flex-1 text-left truncate">{opt.label}</span>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error / helper */}
      {error && (
        <p className="text-xs text-[var(--color-error)] mt-1.5 pl-0.5 font-medium">{error}</p>
      )}
      {!error && helperText && (
        <p className="text-xs text-[var(--color-text-secondary)] mt-1.5 pl-0.5">{helperText}</p>
      )}
    </div>
  );
}

Select.displayName = 'Select';

export { Select, type SelectProps, type SelectOption };
export default Select;
