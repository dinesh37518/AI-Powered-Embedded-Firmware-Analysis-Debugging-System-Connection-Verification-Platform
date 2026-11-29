import React from 'react';
import { cn } from '@/lib/utils';

export interface TabOption {
  id: string;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

interface TabsProps {
  tabs: TabOption[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange, className }) => (
  <div
    role="tablist"
    className={cn(
      'inline-flex flex-wrap items-center gap-1 rounded-xl border border-border-subtle bg-surface p-1 shadow-panel',
      className
    )}
  >
    {tabs.map((tab) => {
      const active = tab.id === activeTab;
      return (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(tab.id)}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan',
            active
              ? 'bg-accent-blue text-white shadow-cta'
              : 'text-txt-secondary hover:bg-surface-elevated hover:text-txt-primary'
          )}
        >
          {tab.icon}
          <span>{tab.label}</span>
          {typeof tab.count === 'number' && (
            <span
              className={cn(
                'rounded-md px-1.5 py-0.5 text-[10px] font-mono tabular-nums',
                active
                  ? 'bg-white/20 text-white'
                  : 'border border-border-subtle bg-canvas text-txt-secondary'
              )}
            >
              {tab.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);
