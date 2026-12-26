import type { AyahRef } from '../domain/quran/types';

/** Ayat pendek yang maknanya utuh bila dibaca sendiri, untuk kartu "Ayat hari ini". */
const AYAHS: readonly (readonly [surah: number, ayah: number])[] = [
  [13, 28],
  [94, 5],
  [2, 152],
  [54, 17],
  [2, 186],
  [39, 53],
  [2, 153],
  [38, 29],
  [16, 97],
  [3, 139],
  [29, 69],
  [17, 9],
  [33, 41],
  [35, 29],
  [10, 57],
  [15, 9],
  [8, 2],
  [2, 45],
  [31, 17],
  [59, 18],
];

export const ayahOfDay = (day: number): AyahRef => {
  const [surah, ayah] = AYAHS[day % AYAHS.length];
  return { surah, ayah };
};
