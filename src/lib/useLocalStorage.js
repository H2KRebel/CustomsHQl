import { useEffect, useState } from 'react';

// useState that reads its starting value from localStorage and saves every change.
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? initialValue : JSON.parse(saved);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage is full or blocked: the app keeps working, it just won't remember.
    }
  }, [key, value]);

  return [value, setValue];
}
