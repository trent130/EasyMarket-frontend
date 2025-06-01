'use client';

import { useEffect, useState } from 'react';

/**
 * Custom hook to handle hydration mismatches caused by browser extensions
 * that add attributes like bis_skin_checked, bis_register, etc.
 */
export function useHydration() {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // Clean up browser extension attributes that cause hydration mismatches
    const cleanupBrowserExtensionAttributes = () => {
      const elementsWithBisAttributes = document.querySelectorAll('[bis_skin_checked], [bis_register]');
      elementsWithBisAttributes.forEach((element) => {
        element.removeAttribute('bis_skin_checked');
        element.removeAttribute('bis_register');
      });
    };

    // Set hydrated state
    setIsHydrated(true);
    
    // Clean up browser extension attributes
    cleanupBrowserExtensionAttributes();
    
    // Set up a mutation observer to clean up attributes added by extensions
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes') {
          const target = mutation.target as Element;
          if (target.hasAttribute('bis_skin_checked')) {
            target.removeAttribute('bis_skin_checked');
          }
          if (target.hasAttribute('bis_register')) {
            target.removeAttribute('bis_register');
          }
        }
      });
    });

    // Start observing
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['bis_skin_checked', 'bis_register'],
      subtree: true
    });

    // Cleanup
    return () => {
      observer.disconnect();
    };
  }, []);

  return isHydrated;
}
