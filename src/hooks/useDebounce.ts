import { useEffect, useState } from "react";

/**
 * Custom hook to debounce a value by a specified delay in milliseconds.
 *
 * @param value The value to debounce.
 * @param delay Milliseconds to delay before updating the debounced value (default: 500ms).
 */
export function useDebounce<T>(value: T, delay = 500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
