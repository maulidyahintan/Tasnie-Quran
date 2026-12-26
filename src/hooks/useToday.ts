import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { dayNumber } from '../domain/memorization/schedule';

/** Milidetik sampai lewat tengah malam setempat. */
function untilMidnight(now: Date): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
  return next.getTime() - now.getTime();
}

/** Nomor hari ini, berganti di tengah malam dan saat aplikasi dibuka kembali. */
export function useToday(): number {
  const [today, setToday] = useState(() => dayNumber(new Date()));
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setToday(dayNumber(new Date()));
    });
    const timer = setTimeout(() => setToday(dayNumber(new Date())), untilMidnight(new Date()));
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [today]);
  return today;
}
