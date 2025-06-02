'use client';

import { useEffect, useState } from 'react';
import { LucideIcon } from 'lucide-react';

interface ClientSafeIconProps {
  icon: LucideIcon;
  className?: string;
  size?: number;
  [key: string]: unknown;
}

/**
 * A wrapper component for Lucide React icons that prevents hydration mismatches
 * by only rendering the icon on the client side after hydration
 */
export function ClientSafeIcon({ icon: Icon, className = '', size, ...props }: ClientSafeIconProps) {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // During SSR and before hydration, render a placeholder
  if (!isHydrated) {
    return (
      <span 
        className={`inline-block ${className}`} 
        style={{ 
          width: size || '1.25rem', 
          height: size || '1.25rem' 
        }}
        aria-hidden="true"
      />
    );
  }

  // After hydration, render the actual icon
  return <Icon className={className} size={size} {...props} />;
}

/**
 * Higher-order component to make any Lucide icon hydration-safe
 */
export function withClientSafeIcon<T extends object>(WrappedIcon: LucideIcon) {
  return function ClientSafeWrappedIcon(props: T & { className?: string; size?: number }) {
    return <ClientSafeIcon icon={WrappedIcon} {...props} />;
  };
}
