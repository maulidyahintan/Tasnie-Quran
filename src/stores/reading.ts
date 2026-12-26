import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { KhatamPlan } from '../domain/khatam/plan';
import { TOTAL_PAGES } from '../domain/quran/mushaf';
import { sameAyah, toIndex } from '../domain/quran/refs';
import type { AyahRef } from '../domain/quran/types';

/**
 * Posisi baca, penanda, catatan, dan khatam. Dipisah dari catatan hafalan
 * karena sering berubah, agar catatan hafalan yang besar tidak ikut ditulis ulang.
 */
export interface ReadingData {
  /** Dicatat otomatis saat meninggalkan layar baca. */
  lastRead: AyahRef | null;
  /** Ditandai sendiri oleh pembaca, seperti pita pada mushaf cetak. */
  mark: AyahRef | null;
  /** Indeks global ayat, yang terbaru di depan. */
  bookmarks: readonly number[];
  /** Catatan pribadi per indeks ayat. */
  notes: Readonly<Record<number, string>>;
  khatam: KhatamPlan | null;
  khatamCount: number;
}

interface ReadingStore extends ReadingData {
  setLastRead: (ref: AyahRef) => void;
  toggleMark: (ref: AyahRef) => void;
  toggleBookmark: (ref: AyahRef) => void;
  setNote: (ref: AyahRef, text: string) => void;
  startKhatam: (days: number, today: number) => void;
  /** Mencatat halaman terakhir yang selesai dibaca dalam rencana khatam. */
  finishPage: (page: number) => void;
  stopKhatam: () => void;
}

const EMPTY: ReadingData = {
  lastRead: null,
  mark: null,
  bookmarks: [],
  notes: {},
  khatam: null,
  khatamCount: 0,
};

export const useReading = create<ReadingStore>()(
  persist(
    (set) => ({
      ...EMPTY,
      setLastRead: (lastRead) => set({ lastRead }),
      toggleMark: (ref) => set((state) => ({ mark: sameAyah(state.mark, ref) ? null : ref })),
      toggleBookmark: (ref) =>
        set((state) => {
          const index = toIndex(ref);
          return {
            bookmarks: state.bookmarks.includes(index)
              ? state.bookmarks.filter((item) => item !== index)
              : [index, ...state.bookmarks],
          };
        }),
      setNote: (ref, text) =>
        set((state) => {
          const { [toIndex(ref)]: _old, ...notes } = state.notes;
          const trimmed = text.trim();
          return { notes: trimmed === '' ? notes : { ...notes, [toIndex(ref)]: trimmed } };
        }),
      startKhatam: (days, today) => set({ khatam: { startDay: today, days, page: 0 } }),
      finishPage: (page) =>
        set((state) => {
          if (!state.khatam || page === state.khatam.page) return state;
          const finished = page >= TOTAL_PAGES && state.khatam.page < TOTAL_PAGES;
          return {
            khatam: { ...state.khatam, page: Math.min(TOTAL_PAGES, Math.max(0, page)) },
            khatamCount: state.khatamCount + (finished ? 1 : 0),
          };
        }),
      stopKhatam: () => set({ khatam: null }),
    }),
    { name: 'tasnie-reading', version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);
