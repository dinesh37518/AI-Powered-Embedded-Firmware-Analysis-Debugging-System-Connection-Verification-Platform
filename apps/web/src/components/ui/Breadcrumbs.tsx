import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export const Breadcrumbs: React.FC<{ items: BreadcrumbItem[] }> = ({ items }) => (
  <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-txt-secondary">
    {items.map((item, idx) => {
      const isLast = idx === items.length - 1;
      return (
        <React.Fragment key={`${item.label}-${idx}`}>
          {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-txt-muted" />}
          {item.to && !isLast ? (
            <Link to={item.to} className="hover:text-accent-cyan transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className={isLast ? 'font-medium text-txt-primary' : undefined}>{item.label}</span>
          )}
        </React.Fragment>
      );
    })}
  </nav>
);
