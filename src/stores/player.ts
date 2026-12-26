import { create } from 'zustand';
import type { AyahRef } from '../domain/quran/types';

export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface PlayerState {
  status: PlayerStatus;
  current: AyahRef | null;
  ayahPass: number;
  rangePass: number;
  /** Judul rentang yang diputar, misalnya "Al-Mulk". */
  title: string;
  /** Waktu berhenti otomatis (milidetik epoch), atau null. */
  sleepAt: number | null;
  /** Pilihan menit yang sedang berlaku, untuk ditampilkan. */
  sleepMinutes: number | null;
}

export const IDLE_PLAYER: PlayerState = {
  status: 'idle',
  current: null,
  ayahPass: 1,
  rangePass: 1,
  title: '',
  sleepAt: null,
  sleepMinutes: null,
};

export const usePlayer = create<PlayerState>()(() => IDLE_PLAYER);
