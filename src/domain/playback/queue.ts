import type { AyahRef } from '../quran/types';

/** `Infinity` berarti diulang terus sampai dihentikan. */
export type RepeatCount = number;

export interface PlaybackPlan {
  readonly ayahs: readonly AyahRef[];
  /** Berapa kali tiap ayat dibaca sebelum lanjut. */
  readonly repeatAyah: RepeatCount;
  /** Berapa kali seluruh rentang (halaman/surah) dibaca. */
  readonly repeatRange: RepeatCount;
}

export interface PlaybackCursor {
  readonly index: number;
  /** Ulangan ayat ke berapa, mulai 1. */
  readonly ayahPass: number;
  /** Ulangan rentang ke berapa, mulai 1. */
  readonly rangePass: number;
}

export const START: PlaybackCursor = { index: 0, ayahPass: 1, rangePass: 1 };

/** Langkah berikutnya setelah satu ayat selesai, atau null bila semuanya tuntas. */
export function advance(plan: PlaybackPlan, cursor: PlaybackCursor): PlaybackCursor | null {
  if (cursor.ayahPass < plan.repeatAyah) return { ...cursor, ayahPass: cursor.ayahPass + 1 };
  if (cursor.index + 1 < plan.ayahs.length) {
    return { ...cursor, index: cursor.index + 1, ayahPass: 1 };
  }
  if (cursor.rangePass < plan.repeatRange) {
    return { index: 0, ayahPass: 1, rangePass: cursor.rangePass + 1 };
  }
  return null;
}

/** Tombol sebelumnya/berikutnya: pindah ayat tanpa mengubah ulangan rentang. */
export function jump(plan: PlaybackPlan, cursor: PlaybackCursor, step: number): PlaybackCursor {
  const last = plan.ayahs.length - 1;
  const index = Math.min(last, Math.max(0, cursor.index + step));
  return { ...cursor, index, ayahPass: 1 };
}

export const REPEAT_OPTIONS: readonly RepeatCount[] = [1, 2, 3, 5, 7, 10, 20, 40, Infinity];

export const formatRepeat = (count: RepeatCount): string => (count === Infinity ? 'Terus' : `${count}\u00D7`);
