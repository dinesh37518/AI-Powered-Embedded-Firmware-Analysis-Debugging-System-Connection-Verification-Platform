import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface DropdownItem {
  id: string;
  label: string;
  sublabel?: string;
  icon?: React.ReactNode;
}

interface DropdownProps {
  triggerLabel: string;
  items: DropdownItem[];
  selectedId?: string;
  onSelect: (id: string) => void;
  align?: 'left' | 'right';
  className?: string;
}

export const Dropdown: React.FC<DropdownProps> = ({
  triggerLabel,
  items,
  selectedId,
  onSelect,
  align = 'left',
  className,
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  return (
    <div ref={ref} className={cn('relative inline-block', className)}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-9 items-center justify-between gap-2 rounded-lg border border-border-subtle bg-surface-elevated px-3 text-xs font-medium text-txt-primary hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
      >
        <span className="truncate max-w-[200px]">{triggerLabel}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-txt-secondary" />
      </button>

      {open && (
        <div
          role="menu"
          className={cn(
            'absolute z-40 mt-1.5 min-w-[240px] rounded-lg border border-border-strong bg-surface-elevated p-1 shadow-xl',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          {items.map((item) => {
            const active = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  onSelect(item.id);
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-start gap-2.5 rounded-md px-2.5 py-2 text-left text-xs transition-colors',
                  active
                    ? 'bg-accent-blue/20 text-accent-cyan'
                    : 'text-txt-primary hover:bg-surface-hover'
                )}
              >
                {item.icon && <span className="mt-0.5 shrink-0">{item.icon}</span>}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{item.label}</span>
                  {item.sublabel && (
                    <span className="block truncate text-[11px] text-txt-secondary">
                      {item.sublabel}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
