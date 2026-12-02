import { useEffect, useState } from 'react';
import { getTodayFormDate } from '../utils/roomHelpers';

/**
 * Keeps a formatted date string automatically synced with the current local day.
 * Refreshes on mount, every 30s, on window focus, and when tab visibility changes.
 */
export function useAutoTodayDate(formatter: () => string = getTodayFormDate): string {
  const [today, setToday] = useState(() => formatter());

  useEffect(() => {
    const refresh = () => {
      const next = formatter();
      setToday((prev) => (prev === next ? prev : next));
    };

    refresh();
    const intervalId = window.setInterval(refresh, 30_000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [formatter]);

  return today;
}
