import type { KeyboardEvent } from 'react';

/** Enter/Space activation for containers that carry role="button". */
export const handleActivationKey =
  (onActivate?: () => void) =>
  (event: KeyboardEvent<HTMLElement>) => {
    if (!onActivate) return;
    // Ignore keys bubbling from nested interactive elements.
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onActivate();
    }
  };
