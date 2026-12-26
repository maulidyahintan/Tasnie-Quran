import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  dayNumber,
  gradeFor,
  review,
  type MemoryBook,
  type MemoryRecord,
} from '../domain/memorization/schedule';
import { addToLog, type DailyLog } from '../domain/memorization/streak';
import { toIndex } from '../domain/quran/refs';
import type { AyahRef } from '../domain/quran/types';
import type { AyahScore } from '../domain/recitation/tracker';

interface ProgressData {
  memory: MemoryBook;
  log: DailyLog;
  lessons: readonly string[];
  quizBest: number;
}

interface ProgressStore extends ProgressData {
  recordSession: (scores: readonly AyahScore[], now?: Date) => void;
  forget: (refs: readonly AyahRef[]) => void;
  completeLesson: (id: string) => void;
  recordQuiz: (percent: number) => void;
}

const EMPTY: ProgressData = {
  memory: {},
  log: {},
  lessons: [],
  quizBest: 0,
};

export const useProgress = create<ProgressStore>()(
  persist(
    (set) => ({
      ...EMPTY,

      recordSession: (scores, now = new Date()) =>
        set((state) => {
          const today = dayNumber(now);
          const finished = scores.filter((score) => score.finished);
          if (finished.length === 0) return state;
          const memory: Record<number, MemoryRecord> = { ...state.memory };
          for (const score of finished) {
            const index = toIndex(score.ref);
            memory[index] = review(memory[index], gradeFor(score.mistakes, score.hints), today);
          }
          return { memory, log: addToLog(state.log, today, finished.length) };
        }),

      forget: (refs) =>
        set((state) => {
          const memory: Record<number, MemoryRecord> = { ...state.memory };
          for (const ref of refs) delete memory[toIndex(ref)];
          return { memory };
        }),

      completeLesson: (id) =>
        set((state) => (state.lessons.includes(id) ? state : { lessons: [...state.lessons, id] })),

      recordQuiz: (percent) => set((state) => ({ quizBest: Math.max(state.quizBest, percent) })),
    }),
    { name: 'tasnie-progress', version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);
