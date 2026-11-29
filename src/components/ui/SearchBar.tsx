import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchBarProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value?: string;
  onChange?: (value: string) => void;
  debounce?: number;
  fullWidth?: boolean;
  inputSize?: 'sm' | 'md' | 'lg';
  containerClassName?: string;
}

const sizeClasses: Record<string, { input: string; icon: string }> = {
  sm: { input: 'h-9 pl-9 pr-8 text-xs rounded-lg', icon: 'h-3.5 w-3.5' },
  md: { input: 'h-11 pl-10 pr-9 text-sm rounded-xl', icon: 'h-4 w-4' },
  lg: { input: 'h-13 pl-12 pr-10 text-base rounded-xl', icon: 'h-5 w-5' },
};

function SearchBar({
  value: controlledValue,
  onChange,
  debounce = 300,
  fullWidth = true,
  inputSize = 'md',
  containerClassName,
  placeholder = 'Search…',
  className,
  ...props
}: SearchBarProps) {
  const [internalValue, setInternalValue] = useState(controlledValue ?? '');
  const displayValue = controlledValue ?? internalValue;
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  /* Sync controlled value */
  useEffect(() => {
    if (controlledValue !== undefined) setInternalValue(controlledValue);
  }, [controlledValue]);

  const emitChange = useCallback(
    (v: string) => {
      if (debounce > 0) {
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => onChange?.(v), debounce);
      } else {
        onChange?.(v);
      }
    },
    [debounce, onChange],
  );

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setInternalValue(v);
    emitChange(v);
  };

  const handleClear = () => {
    setInternalValue('');
    onChange?.('');
    clearTimeout(timerRef.current);
  };

  const sizes = sizeClasses[inputSize];

  return (
    <div className={cn('relative', fullWidth && 'w-full', containerClassName)}>
      <Search
        className={cn(
          'absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] pointer-events-none',
          sizes.icon,
        )}
      />
      <input
        type="text"
        value={displayValue}
        onChange={handleChange}
        placeholder={placeholder}
        className={cn(
          'w-full font-medium',
          'bg-[var(--color-input-bg)] text-[var(--color-text-primary)]',
          'border border-[var(--color-border)]',
          'placeholder:text-[var(--color-text-secondary)]/50',
          'transition-all duration-200',
          'focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)]',
          sizes.input,
          className,
        )}
        {...props}
      />
      {displayValue && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
          aria-label="Clear search"
        >
          <X className={sizes.icon} />
        </button>
      )}
    </div>
  );
}

SearchBar.displayName = 'SearchBar';

export { SearchBar, type SearchBarProps };
export default SearchBar;
