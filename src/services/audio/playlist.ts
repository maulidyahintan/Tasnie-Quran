import { pageOf, pageRange, TOTAL_PAGES } from '../../domain/quran/mushaf';
import { rangeOf, sameAyah, surahRange } from '../../domain/quran/refs';
import { getSurah } from '../../domain/quran/surahs';
import type { AyahRef } from '../../domain/quran/types';
import { murattal, type NextSource } from './murattal';

const surahSource =
  (surah: number): NextSource =>
  () =>
    surah > 114
      ? null
      : { ayahs: surahRange(surah), title: getSurah(surah).name, next: surahSource(surah + 1) };

const pageSource =
  (page: number): NextSource =>
  () => {
    if (page > TOTAL_PAGES) return null;
    const { from, to } = pageRange(page);
    return { ayahs: rangeOf(from, to), title: `Halaman ${page}`, next: pageSource(page + 1) };
  };

/** Memutar satu surah, lalu surah berikutnya bila "lanjut otomatis" menyala. */
export function playSurah(surah: number, fromAyah = 1): void {
  void murattal.play(surahRange(surah), getSurah(surah).name, fromAyah - 1, surahSource(surah + 1));
}

/** Memutar satu halaman mulai dari ayat yang disentuh. */
export function playPage(ref: AyahRef): void {
  const page = pageOf(ref);
  const { from, to } = pageRange(page);
  const ayahs = rangeOf(from, to);
  void murattal.play(
    ayahs,
    `Halaman ${page}`,
    ayahs.findIndex((item) => sameAyah(item, ref)),
    pageSource(page + 1),
  );
}
