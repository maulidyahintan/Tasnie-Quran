import { useMemo } from 'react';
import { surahsIn } from '../../domain/reading/memorized';
import { readingsOn, type PrayerReading } from '../../domain/reading/plan';
import { usePrayerReading } from '../../stores/prayerReading';

/** Bacaan lima waktu untuk satu hari menurut hafalan yang ditulis pengguna. */
export function usePrayerReadings(day: number): readonly PrayerReading[] {
  const spans = usePrayerReading((s) => s.spans);
  const swaps = usePrayerReading((s) => (s.swapDay === day ? s.swaps : undefined));
  return useMemo(() => readingsOn(surahsIn(spans), day, swaps), [day, spans, swaps]);
}
