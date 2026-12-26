import { getReciter } from '../../content/reciters';
import type { AyahRef } from '../../domain/quran/types';

const pad = (value: number): string => String(value).padStart(3, '0');

export const ayahFileName = ({ surah, ayah }: AyahRef): string => `${pad(surah)}${pad(ayah)}.mp3`;

export const ayahUrl = (reciterId: string, ref: AyahRef): string =>
  `https://everyayah.com/data/${getReciter(reciterId).folder}/${ayahFileName(ref)}`;

/**
 * Rekaman satu kata dari Quran.com. Pada empat ayat ini pembagian katanya
 * berbeda dengan teks kita, sehingga audio per kata tidak ditawarkan.
 */
const MISALIGNED = new Set(['2:181', '8:6', '13:37', '37:130']);

export function wordUrl({ surah, ayah }: AyahRef, word: number): string | null {
  if (MISALIGNED.has(`${surah}:${ayah}`)) return null;
  return `https://audio.qurancdn.com/wbw/${pad(surah)}_${pad(ayah)}_${pad(word + 1)}.mp3`;
}
