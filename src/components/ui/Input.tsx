import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  helperText?: string;
  prefixIcon?: React.ReactNode;
  leftIcon?: React.ReactNode;
  suffixIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isPassword?: boolean;
  fullWidth?: boolean;
  inputSize?: 'sm' | 'md' | 'lg';
  containerClassName?: string;
}

const inputSizeClasses: Record<string, string> = {
  sm: 'h-9 px-3 text-xs rounded-lg',
  md: 'h-11 px-4 text-sm rounded-xl',
  lg: 'h-13 px-5 text-base rounded-xl',
};

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      prefixIcon,
      leftIcon,
      suffixIcon,
      rightIcon,
      isPassword = false,
      fullWidth = true,
      inputSize = 'md',
      containerClassName,
      className,
      id,
      type,
      disabled,
      ...props
    },
    ref,
  ) => {
    const resolvedPrefixIcon = prefixIcon ?? leftIcon;
    const resolvedSuffixIcon = suffixIcon ?? rightIcon;
    const [showPassword, setShowPassword] = useState(false);
    const inputId = id || `input-${label?.toLowerCase().replace(/\s+/g, '-') ?? 'field'}`;
    const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

    return (
      <div className={cn('flex flex-col gap-1.5', fullWidth && 'w-full', containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-[var(--color-text-primary)] pl-0.5"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {resolvedPrefixIcon && (
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] [&_svg]:h-4 [&_svg]:w-4 pointer-events-none">
              {resolvedPrefixIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            type={resolvedType}
            disabled={disabled}
            className={cn(
              'w-full font-medium',
              'bg-[var(--color-input-bg)] text-[var(--color-text-primary)]',
              'border border-[var(--color-border)]',
              'placeholder:text-[var(--color-text-secondary)]/50',
              'transition-all duration-200 ease-out',
              'focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              error && 'border-[var(--color-error)] focus:ring-[var(--color-error)]/40 focus:border-[var(--color-error)]',
              inputSizeClasses[inputSize],
              resolvedPrefixIcon && 'pl-10',
              (resolvedSuffixIcon || isPassword) && 'pr-10',
              className,
            )}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
            }
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
              tabIndex={-1}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
          {suffixIcon && !isPassword && (
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)] [&_svg]:h-4 [&_svg]:w-4 pointer-events-none">
              {suffixIcon}
            </span>
          )}
        </div>
        {error && (
          <p id={`${inputId}-error`} className="text-xs text-[var(--color-error)] pl-0.5 font-medium">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p id={`${inputId}-helper`} className="text-xs text-[var(--color-text-secondary)] pl-0.5">
            {helperText}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';

export { Input, type InputProps };
export default Input;
