import { SURAHS, TOTAL_AYAHS, getSurah } from './surahs';
import type { AyahRef } from './types';

export const ayahKey = ({ surah, ayah }: AyahRef): string => `${surah}:${ayah}`;

export const sameAyah = (a: AyahRef | null | undefined, b: AyahRef | null | undefined): boolean =>
  !!a && !!b && a.surah === b.surah && a.ayah === b.ayah;

/** Indeks global 0-6235, berguna untuk perbandingan dan rentang lintas surah. */
export function toIndex({ surah, ayah }: AyahRef): number {
  const meta = getSurah(surah);
  if (ayah < 1 || ayah > meta.ayahCount) {
    throw new RangeError(`Ayat ${surah}:${ayah} tidak ada`);
  }
  return meta.firstIndex + ayah - 1;
}

export function fromIndex(index: number): AyahRef {
  if (index < 0 || index >= TOTAL_AYAHS) throw new RangeError(`Indeks ayat ${index} tidak ada`);
  let low = 0;
  let high = SURAHS.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (SURAHS[middle].firstIndex <= index) low = middle;
    else high = middle - 1;
  }
  return { surah: low + 1, ayah: index - SURAHS[low].firstIndex + 1 };
}

/** Semua ayat dari `from` sampai `to`, termasuk keduanya. */
export function rangeOf(from: AyahRef, to: AyahRef): AyahRef[] {
  const start = toIndex(from);
  const end = toIndex(to);
  if (end < start) throw new RangeError('Rentang ayat terbalik');
  return Array.from({ length: end - start + 1 }, (_, i) => fromIndex(start + i));
}

export function surahRange(surah: number): AyahRef[] {
  return rangeOf({ surah, ayah: 1 }, { surah, ayah: getSurah(surah).ayahCount });
}

/** Judul rentang yang mudah dibaca: "Al-Mulk 1-5" atau "An-Nas 6 - Al-Falaq 1". */
export function formatRange(from: AyahRef, to: AyahRef): string {
  const first = getSurah(from.surah).name;
  if (from.surah !== to.surah) {
    return `${first} ${from.ayah} sampai ${getSurah(to.surah).name} ${to.ayah}`;
  }
  if (from.ayah === to.ayah) return `${first} ayat ${from.ayah}`;
  return `${first} ayat ${from.ayah}\u2013${to.ayah}`;
}
