import { SURAH_LOADERS, TAFSIR_LOADERS } from '../../data/quran/loaders';
import { getSurah } from './surahs';
import type { Ayah, AyahRef, SurahChunk } from './types';

const chunkCache = new Map<number, SurahChunk>();
const ayahCache = new Map<number, readonly Ayah[]>();

function loadChunk(surah: number): SurahChunk {
  let chunk = chunkCache.get(surah);
  if (!chunk) {
    getSurah(surah); // memvalidasi nomor surah
    chunk = SURAH_LOADERS[surah - 1]();
    chunkCache.set(surah, chunk);
  }
  return chunk;
}

/** Semua ayat satu surah. Dimuat sekali lalu dipakai ulang (referensi stabil). */
export function getAyahs(surah: number): readonly Ayah[] {
  let ayahs = ayahCache.get(surah);
  if (!ayahs) {
    const chunk = loadChunk(surah);
    ayahs = chunk.t.map((text, i) => ({
      surah,
      ayah: i + 1,
      text,
      translation: chunk.i[i],
      latin: chunk.l[i],
      words: splitWords(text),
      imlai: chunk.k[i].split(' '),
      tajweed: chunk.j[i],
    }));
    ayahCache.set(surah, ayahs);
  }
  return ayahs;
}

export function getAyah({ surah, ayah }: AyahRef): Ayah {
  const found = getAyahs(surah)[ayah - 1];
  if (!found) throw new RangeError(`Ayat ${surah}:${ayah} tidak ada`);
  return found;
}

/** Tafsir ringkas Kementerian Agama RI. */
export function getTafsir(ref: AyahRef): string {
  getAyah(ref); // memvalidasi rujukan
  return TAFSIR_LOADERS[ref.surah - 1]()[ref.ayah - 1];
}

/**
 * Tanda sajdah disambung dengan spasi tak-putus ke kata terakhir, sehingga
 * pemisahan dengan spasi biasa selalu menghasilkan jumlah kata yang benar.
 */
export function splitWords(text: string): string[] {
  return text.split(' ');
}

export const BASMALAH = (): string => getAyahs(1)[0].text;

/** Basmalah ditulis sebagai pembuka semua surah kecuali Al-Fatihah (ayat 1) dan At-Taubah. */
export const hasOpeningBasmalah = (surah: number): boolean => surah !== 1 && surah !== 9;
