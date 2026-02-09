// Accessibility utilities for better keyboard navigation and screen reader support

export const a11y = {
  // Screen reader only text
  srOnly: "sr-only",
  
  // Focus visible styles
  focusVisible: "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
  
  // Skip to content link
  skipLink: "sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md",
  
  // Keyboard navigation
  keyboardFocusable: "focus:outline-none focus:ring-2 focus:ring-primary",
  
  // Interactive element states
  disabled: "opacity-50 cursor-not-allowed",
  loading: "cursor-wait opacity-75",
};

// ARIA label helpers
export function getAriaLabel(action: string, item?: string) {
  return item ? `${action} ${item}` : action;
}

// Keyboard event helpers
export function handleKeyboardClick(
  e: React.KeyboardEvent,
  callback: () => void
) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    callback();
  }
}

// Focus trap for modals
export function trapFocus(element: HTMLElement) {
  const focusableElements = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const firstElement = focusableElements[0] as HTMLElement;
  const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

  function handleTabKey(e: KeyboardEvent) {
    if (e.key !== 'Tab') return;

    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        lastElement.focus();
        e.preventDefault();
      }
    } else {
      if (document.activeElement === lastElement) {
        firstElement.focus();
        e.preventDefault();
      }
    }
  }

  element.addEventListener('keydown', handleTabKey);
  firstElement?.focus();

  return () => {
    element.removeEventListener('keydown', handleTabKey);
  };
}
