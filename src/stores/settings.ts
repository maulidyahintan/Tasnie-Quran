import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_RECITER_ID } from '../content/reciters';
import type { Place } from '../domain/prayer/cities';
import type { Strictness } from '../domain/recitation/arabic';

export type ThemeMode = 'system' | 'light' | 'dark' | 'black';
/** tegur: berhenti dan membetulkan saat salah; catat: terus menyimak, dinilai di akhir. */
export type CorrectionMode = 'tegur' | 'catat';

export interface Settings {
  theme: ThemeMode;
  reciterId: string;
  arabicSize: number;
  showTranslation: boolean;
  showLatin: boolean;
  /** Ukuran huruf terjemahan dan Latin. */
  textSize: number;
  showTajweed: boolean;
  repeatAyah: number;
  repeatRange: number;
  playbackRate: number;
  /** Lanjut ke surah atau halaman berikutnya setelah selesai. */
  autoNext: boolean;
  strictness: Strictness;
  correction: CorrectionMode;
  dailyTarget: number;
  /** Tempat untuk jadwal shalat dan kiblat. */
  place: Place | null;
  hijriShift: number;
  prayerAlerts: boolean;
  /** Jam pengingat murojaah (0-23), atau null bila dimatikan. */
  reminderHour: number | null;
  /** Sudah menyetujui penjelasan bahwa suara diteruskan ke pengenal suara perangkat. */
  micConsent: boolean;
}

interface SettingsStore extends Settings {
  update: (patch: Partial<Settings>) => void;
}

export const ARABIC_SIZES = [24, 28, 32, 38, 46, 56] as const;
export const TEXT_SIZES = [15, 17, 20, 24] as const;
export const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5] as const;
export const DAILY_TARGETS = [5, 10, 20, 40, 60] as const;

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  reciterId: DEFAULT_RECITER_ID,
  arabicSize: 28,
  showTranslation: true,
  showLatin: false,
  textSize: 15,
  showTajweed: true,
  repeatAyah: 1,
  repeatRange: 1,
  playbackRate: 1,
  autoNext: true,
  strictness: 'normal',
  correction: 'tegur',
  dailyTarget: 10,
  place: null,
  hijriShift: 0,
  prayerAlerts: false,
  reminderHour: null,
  micConsent: false,
};

export const useSettings = create<SettingsStore>()(
  persist((set) => ({ ...DEFAULT_SETTINGS, update: (patch) => set(patch) }), {
    name: 'tasnie-settings',
    version: 1,
    storage: createJSONStorage(() => AsyncStorage, {
      // JSON tidak mengenal Infinity (ulang terus), jadi disimpan sebagai teks.
      replacer: (_, value) => (value === Infinity ? 'Infinity' : value),
      reviver: (_, value) => (value === 'Infinity' ? Infinity : value),
    }),
    partialize: ({ update: _update, ...settings }) => settings,
  }),
);
