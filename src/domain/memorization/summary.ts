import { fromIndex } from '../quran/refs';
import { getSurah } from '../quran/surahs';
import type { Surah } from '../quran/types';
import type { MemoryBook } from './schedule';

export interface SurahProgress {
  readonly surah: Surah;
  readonly memorized: number;
  readonly ratio: number;
  /** Nomor hari murojaah terdekat di surah ini. */
  readonly nextDue: number;
}

/** Ringkasan per surah yang sudah mulai dihafal, urut mushaf. */
export function surahProgress(book: MemoryBook): SurahProgress[] {
  const bySurah = new Map<number, { memorized: number; nextDue: number }>();
  for (const [key, record] of Object.entries(book)) {
    const { surah } = fromIndex(Number(key));
    const entry = bySurah.get(surah) ?? { memorized: 0, nextDue: Infinity };
    entry.memorized += 1;
    entry.nextDue = Math.min(entry.nextDue, record.due);
    bySurah.set(surah, entry);
  }
  return [...bySurah.entries()]
    .sort(([a], [b]) => a - b)
    .map(([number, entry]) => {
      const surah = getSurah(number);
      return { surah, ...entry, ratio: entry.memorized / surah.ayahCount };
    });
}
