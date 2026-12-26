import { useEffect, useState } from 'react';
import { usePrayerReading } from './prayerReading';
import { useProgress } from './progress';
import { useReading } from './reading';
import { useSettings } from './settings';
import { useWorship } from './worship';

const STORES = [useSettings, useReading, useProgress, useWorship, usePrayerReading];

const allReady = (): boolean => STORES.every((store) => store.persist.hasHydrated());

/**
 * true setelah semua data pengguna terbaca. Layar ditahan sampai saat itu agar
 * tidak sempat tampil kosong, dan data lama tidak tertimpa nilai bawaan.
 */
export function useHydrated(): boolean {
  const [ready, setReady] = useState(allReady);
  useEffect(() => {
    const check = () => setReady(allReady());
    const stops = STORES.map((store) => store.persist.onFinishHydration(check));
    check();
    return () => stops.forEach((stop) => stop());
  }, []);
  return ready;
}
