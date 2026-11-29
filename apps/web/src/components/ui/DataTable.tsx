import React from 'react';
import { cn } from '@/lib/utils';

export interface ColumnDef<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  selectedRowKey?: string;
  emptyFallback?: React.ReactNode;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  onRowClick,
  selectedRowKey,
  emptyFallback,
}: DataTableProps<T>): React.ReactElement {
  if (data.length === 0 && emptyFallback) {
    return <>{emptyFallback}</>;
  }

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-border-subtle bg-surface shadow-panel">
      <table className="w-full border-collapse text-left text-xs sm:text-sm">
        <thead>
          <tr className="border-b border-border-subtle bg-surface-elevated/80 text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">
            {columns.map((col) => (
              <th key={col.key} className={cn('px-4 py-3 whitespace-nowrap', col.className)}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle/70">
          {data.map((row) => {
            const key = rowKey(row);
            const selected = selectedRowKey === key;
            return (
              <tr
                key={key}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  'transition-colors duration-100',
                  onRowClick ? 'cursor-pointer hover:bg-surface-hover/70' : 'hover:bg-surface-elevated/45',
                  selected && 'bg-accent-blue/12'
                )}
              >
                {columns.map((col) => (
                  <td key={col.key} className={cn('px-4 py-3 align-middle', col.className)}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
