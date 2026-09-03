'use client';

import { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface LoadingStateProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'spinner' | 'skeleton' | 'progress';
  size?: 'sm' | 'md' | 'lg';
  count?: number; // How many skeleton blocks to show
  rows?: number;  // Optional: grid rows
  columns?: number; // Optional: grid columns
}

export const LoadingState = ({
  variant = 'spinner',
  size = 'md',
  count = 1,
  rows,
  columns,
  className,
  ...props
}: LoadingStateProps) => {
  const label = props['aria-label'] ?? 'Loading';

  if (variant === 'skeleton') {
    const skeletons = Array.from({ length: count });

    return (
      <div
        className={cn(
          'flex flex-wrap gap-2',
          rows && columns && 'grid',
          rows && columns && `grid-rows-${rows} grid-cols-${columns}`,
          className
        )}
        role="status"
        aria-live="polite"
        aria-label={label}
        {...props}
      >
        {skeletons.map((_, idx) => (
          <div
            key={idx}
            className="animate-pulse bg-muted/70 rounded h-4 w-full"
          />
        ))}
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  if (variant === 'progress') {
    return (
      <div
        className={cn(
          'h-1 w-full bg-muted/70 overflow-hidden rounded',
          className
        )}
        role="progressbar"
        aria-label={label}
        {...props}
      >
        <div className="h-full bg-primary animate-progress-indeterminate" />
      </div>
    );
  }

  const spinnerSizes = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  return (
    <div
      className={cn(
        'flex items-center justify-center',
        className
      )}
      role="status"
      aria-live="polite"
      aria-label={label}
      {...props}
    >
      <div
        className={cn(
          'border-4 border-muted/70 border-t-primary rounded-full animate-spin',
          spinnerSizes[size]
        )}
        aria-hidden="true"
      />
      <span className="sr-only">{label}</span>
    </div>
  );
};
