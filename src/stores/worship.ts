import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Hitungan tasbih dan dzikir harian. */
interface WorshipStore {
  tasbih: number;
  tasbihTarget: number;
  /** Hitungan dzikir hanya berlaku pada hari `dzikirDay`. */
  dzikirDay: number;
  dzikir: Readonly<Record<string, number>>;
  tap: () => void;
  resetTasbih: () => void;
  setTarget: (target: number) => void;
  countDzikir: (key: string, goal: number, today: number) => void;
  resetDzikir: (prefix: string) => void;
}

export const TASBIH_TARGETS = [33, 100, Infinity] as const;

export const useWorship = create<WorshipStore>()(
  persist(
    (set) => ({
      tasbih: 0,
      tasbihTarget: 33,
      dzikirDay: 0,
      dzikir: {},
      tap: () => set((state) => ({ tasbih: state.tasbih + 1 })),
      resetTasbih: () => set({ tasbih: 0 }),
      setTarget: (tasbihTarget) => set({ tasbihTarget, tasbih: 0 }),
      countDzikir: (key, goal, today) =>
        set((state) => {
          const dzikir = state.dzikirDay === today ? state.dzikir : {};
          return { dzikirDay: today, dzikir: { ...dzikir, [key]: Math.min(goal, (dzikir[key] ?? 0) + 1) } };
        }),
      resetDzikir: (prefix) =>
        set((state) => ({
          dzikir: Object.fromEntries(Object.entries(state.dzikir).filter(([key]) => !key.startsWith(prefix))),
        })),
    }),
    {
      name: 'tasnie-worship',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage, {
        replacer: (_, value) => (value === Infinity ? 'Infinity' : value),
        reviver: (_, value) => (value === 'Infinity' ? Infinity : value),
      }),
    },
  ),
);
