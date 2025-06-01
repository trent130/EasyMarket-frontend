'use client';

import { forwardRef, HTMLAttributes } from 'react';

/**
 * A div component that's safe from hydration mismatches caused by browser extensions
 */
export const HydrationSafeDiv = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ children, ...props }, ref) => {
  return (
    <div ref={ref} {...props} suppressHydrationWarning>
      {children}
    </div>
  );
});

HydrationSafeDiv.displayName = 'HydrationSafeDiv';
