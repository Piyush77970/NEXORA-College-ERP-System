import React, { useState, useCallback } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown, Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/Skeleton';

/* ── Types ───────────────────────────────────────────────────────────── */
type SortDirection = 'asc' | 'desc' | null;

interface Column<T> {
  key: string;
  header: string;
  sortable?: boolean;
  className?: string;
  headerClassName?: string;
  render?: (row: T, index: number) => React.ReactNode;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  loadingRows?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  onSort?: (key: string, direction: SortDirection) => void;
  onRowClick?: (row: T, index: number) => void;
  rowKey?: (row: T, index: number) => string;
  className?: string;
  containerClassName?: string;
}

/* ── Sort Icon Helper ────────────────────────────────────────────────── */
function SortIcon({ direction }: { direction: SortDirection }) {
  if (direction === 'asc') return <ChevronUp className="h-3.5 w-3.5" />;
  if (direction === 'desc') return <ChevronDown className="h-3.5 w-3.5" />;
  return <ChevronsUpDown className="h-3.5 w-3.5 opacity-40" />;
}

/* ── Table Root ──────────────────────────────────────────────────────── */
function Table<T>({
  columns,
  data,
  isLoading = false,
  loadingRows = 5,
  emptyTitle = 'No data found',
  emptyDescription = 'There are no records to display.',
  onSort,
  onRowClick,
  rowKey,
  className,
  containerClassName,
}: TableProps<T>) {
  const [sortState, setSortState] = useState<{ key: string; direction: SortDirection }>({
    key: '',
    direction: null,
  });

  const handleSort = useCallback(
    (key: string) => {
      let next: SortDirection;
      if (sortState.key !== key) {
        next = 'asc';
      } else if (sortState.direction === 'asc') {
        next = 'desc';
      } else {
        next = null;
      }
      setSortState({ key: next ? key : '', direction: next });
      onSort?.(key, next);
    },
    [sortState, onSort],
  );

  /* ── Loading skeleton ──────────────────────────────────────────────── */
  if (isLoading) {
    return (
      <div className={cn('overflow-x-auto rounded-xl border border-[var(--color-border)]', containerClassName)}>
        <table className={cn('w-full text-sm', className)}>
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    'px-4 py-3 text-left font-semibold text-[var(--color-text-secondary)] text-xs uppercase tracking-wider',
                    col.headerClassName,
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: loadingRows }).map((_, i) => (
              <tr key={i} className="border-b border-[var(--color-border)] last:border-b-0">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3">
                    <Skeleton variant="text" className="h-4 w-3/4" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  /* ── Empty state ───────────────────────────────────────────────────── */
  if (data.length === 0) {
    return (
      <div className={cn('overflow-x-auto rounded-xl border border-[var(--color-border)]', containerClassName)}>
        <table className={cn('w-full text-sm', className)}>
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    'px-4 py-3 text-left font-semibold text-[var(--color-text-secondary)] text-xs uppercase tracking-wider',
                    col.headerClassName,
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
        </table>
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <div className="p-3 rounded-full bg-[var(--color-surface-secondary)]">
            <Inbox className="h-8 w-8 text-[var(--color-text-secondary)]" />
          </div>
          <p className="text-sm font-semibold text-[var(--color-text-primary)]">{emptyTitle}</p>
          <p className="text-xs text-[var(--color-text-secondary)]">{emptyDescription}</p>
        </div>
      </div>
    );
  }

  /* ── Data table ────────────────────────────────────────────────────── */
  return (
    <div className={cn('overflow-x-auto rounded-xl border border-[var(--color-border)]', containerClassName)}>
      <table className={cn('w-full text-sm', className)}>
        <thead>
          <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  'px-4 py-3 text-left font-semibold text-[var(--color-text-secondary)] text-xs uppercase tracking-wider',
                  col.sortable && 'cursor-pointer select-none hover:text-[var(--color-text-primary)] transition-colors',
                  col.headerClassName,
                )}
                onClick={col.sortable ? () => handleSort(col.key) : undefined}
              >
                <span className="inline-flex items-center gap-1.5">
                  {col.header}
                  {col.sortable && (
                    <SortIcon direction={sortState.key === col.key ? sortState.direction : null} />
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={rowKey ? rowKey(row, idx) : idx}
              onClick={onRowClick ? () => onRowClick(row, idx) : undefined}
              className={cn(
                'border-b border-[var(--color-border)] last:border-b-0',
                'transition-colors duration-150',
                'hover:bg-[var(--color-hover)]',
                onRowClick && 'cursor-pointer',
              )}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn(
                    'px-4 py-3 text-[var(--color-text-primary)]',
                    col.className,
                  )}
                >
                  {col.render
                    ? col.render(row, idx)
                    : (row as Record<string, unknown>)[col.key] as React.ReactNode}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

Table.displayName = 'Table';

export { Table, type TableProps, type Column, type SortDirection };
export default Table;
