import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

/* ── Types ───────────────────────────────────────────────────────────── */
type TabVariant = 'underline' | 'pills' | 'enclosed';

interface TabItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  badge?: string | number;
}

interface TabsProps {
  items: TabItem[];
  variant?: TabVariant;
  value?: string;
  defaultValue?: string;
  onChange?: (key: string) => void;
  className?: string;
  fullWidth?: boolean;
}

/* ── Variant styles ──────────────────────────────────────────────────── */
const containerVariantClasses: Record<TabVariant, string> = {
  underline: 'border-b border-[var(--color-border)]',
  pills: 'bg-[var(--color-surface-secondary)] p-1 rounded-xl',
  enclosed: 'bg-[var(--color-surface-secondary)] p-1 rounded-xl border border-[var(--color-border)]',
};

const getTabClasses = (variant: TabVariant, isActive: boolean, isDisabled: boolean): string => {
  const base = 'relative z-10 flex items-center justify-center gap-2 font-medium transition-colors duration-200 outline-none';

  if (isDisabled) return cn(base, 'opacity-40 cursor-not-allowed');

  switch (variant) {
    case 'underline':
      return cn(
        base,
        'px-4 py-2.5 text-sm rounded-t-lg',
        isActive
          ? 'text-[var(--color-primary)]'
          : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]',
      );
    case 'pills':
      return cn(
        base,
        'px-4 py-2 text-sm rounded-lg',
        isActive
          ? 'text-[var(--color-text-primary)]'
          : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]',
      );
    case 'enclosed':
      return cn(
        base,
        'px-4 py-2 text-sm rounded-lg',
        isActive
          ? 'text-[var(--color-text-primary)]'
          : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]',
      );
  }
};

/* ── Indicator ───────────────────────────────────────────────────────── */
interface IndicatorStyle {
  left: number;
  width: number;
}

function Indicator({ variant, style }: { variant: TabVariant; style: IndicatorStyle }) {
  if (variant === 'underline') {
    return (
      <motion.div
        layoutId="tab-indicator"
        className="absolute bottom-0 h-0.5 bg-[var(--color-primary)] rounded-full"
        style={{ left: style.left, width: style.width }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      />
    );
  }

  return (
    <motion.div
      layoutId="tab-indicator"
      className={cn(
        'absolute rounded-lg',
        variant === 'pills'
          ? 'bg-[var(--color-card)] shadow-sm inset-y-0'
          : 'bg-[var(--color-card)] shadow-sm inset-y-0',
      )}
      style={{ left: style.left, width: style.width }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
    />
  );
}

/* ── Tabs ─────────────────────────────────────────────────────────────── */
function Tabs({
  items,
  variant = 'underline',
  value,
  defaultValue,
  onChange,
  className,
  fullWidth = false,
}: TabsProps) {
  const [internalValue, setInternalValue] = useState(defaultValue ?? items[0]?.key ?? '');
  const activeKey = value ?? internalValue;

  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const [indicatorStyle, setIndicatorStyle] = useState<IndicatorStyle>({ left: 0, width: 0 });

  const updateIndicator = useCallback(() => {
    const idx = items.findIndex((t) => t.key === activeKey);
    const el = tabsRef.current[idx];
    if (el) {
      const parent = el.parentElement;
      if (parent) {
        setIndicatorStyle({
          left: el.offsetLeft,
          width: el.offsetWidth,
        });
      }
    }
  }, [activeKey, items]);

  useEffect(() => {
    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [updateIndicator]);

  const handleSelect = (key: string) => {
    if (value === undefined) setInternalValue(key);
    onChange?.(key);
  };

  return (
    <div
      role="tablist"
      className={cn(
        'relative flex',
        containerVariantClasses[variant],
        fullWidth ? 'w-full' : 'w-fit',
        className,
      )}
    >
      <Indicator variant={variant} style={indicatorStyle} />
      {items.map((tab, idx) => (
        <button
          key={tab.key}
          ref={(el) => { tabsRef.current[idx] = el; }}
          role="tab"
          aria-selected={activeKey === tab.key}
          aria-disabled={tab.disabled}
          onClick={() => !tab.disabled && handleSelect(tab.key)}
          className={cn(
            getTabClasses(variant, activeKey === tab.key, !!tab.disabled),
            fullWidth && 'flex-1',
          )}
        >
          {tab.icon && <span className="[&_svg]:h-4 [&_svg]:w-4">{tab.icon}</span>}
          <span>{tab.label}</span>
          {tab.badge !== undefined && (
            <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[var(--color-primary)]/15 text-[var(--color-primary)]">
              {tab.badge}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

Tabs.displayName = 'Tabs';

export { Tabs, type TabsProps, type TabItem, type TabVariant };
export default Tabs;
