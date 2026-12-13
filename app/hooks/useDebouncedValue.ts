import { useEffect, useState } from 'react';

/**
 * Returns `value` after it has stayed unchanged for `delay` milliseconds.
 * Useful for search inputs that trigger API requests.
 */
export function useDebouncedValue<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

export default useDebouncedValue;
