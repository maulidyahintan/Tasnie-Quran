import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mergeSpans, removeSpan, type SurahSpan } from '../domain/reading/memorized';
import type { Prayer, Swaps } from '../domain/reading/plan';

/** Hafalan yang ditulis pengguna sebagai bahan bacaan shalat. */
interface PrayerReadingStore {
  spans: readonly SurahSpan[];
  /** Permintaan "ganti bacaan" hanya berlaku pada hari `swapDay`. */
  swapDay: number;
  swaps: Swaps;
  addSpans: (spans: readonly SurahSpan[]) => void;
  removeSpan: (span: SurahSpan) => void;
  swap: (prayer: Prayer, today: number) => void;
}

export const usePrayerReading = create<PrayerReadingStore>()(
  persist(
    (set) => ({
      spans: [],
      swapDay: 0,
      swaps: {},
      addSpans: (spans) => set((state) => ({ spans: mergeSpans([...state.spans, ...spans]) })),
      removeSpan: (span) => set((state) => ({ spans: removeSpan(state.spans, span) })),
      swap: (prayer, today) =>
        set((state) => {
          const swaps = state.swapDay === today ? state.swaps : {};
          return { swapDay: today, swaps: { ...swaps, [prayer]: (swaps[prayer] ?? 0) + 1 } };
        }),
    }),
    { name: 'tasnie-bacaan-shalat', version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);
