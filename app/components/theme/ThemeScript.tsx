'use client';

import { useEffect } from 'react';

/**
 * ThemeScript component to prevent flash of unstyled content (FOUC)
 * This sets the theme class immediately on the document element
 */
export default function ThemeScript() {
  useEffect(() => {
    // Get the stored theme or default to dark
    const storedTheme = localStorage.getItem('theme') || 'dark';
    
    // Apply the theme class immediately
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(storedTheme);
    
    // Also apply to body for additional styling
    document.body.classList.remove('light', 'dark');
    document.body.classList.add(storedTheme);
  }, []);

  return null;
}
