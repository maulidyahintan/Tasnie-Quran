import { TOTAL_PAGES } from './mushaf';
import { SURAHS } from './surahs';
import type { AyahRef, Surah } from './types';

/** Menyamakan ragam ejaan Latin: "Al-Kahfi", "kahf", "alkahfi", "Yaasiin", "yasin". */
export function simplifyLatin(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .replace(/^(al|ar|as|asy|ash|at|ath|an|ad|adh|az|adz)(?=[a-z]{4,})/, '')
    .replace(/ts/g, 's')
    .replace(/th/g, 't')
    .replace(/sh|sy/g, 's')
    .replace(/dh|dz|zh/g, 'z')
    .replace(/gh/g, 'g')
    .replace(/kh/g, 'h')
    .replace(/aw/g, 'au')
    .replace(/ay|ai/g, 'ai')
    .replace(/oo/g, 'u')
    .replace(/ee/g, 'i')
    .replace(/(.)\1+/g, '$1');
}

/** Nama lain yang lazim di Indonesia. */
const ALIASES: Record<number, string> = {
  9: 'baraah',
  17: 'bani israil',
  18: 'kahfi',
  40: 'mukmin',
  41: 'ha mim sajdah',
  47: 'qital',
  61: 'shaf',
  76: 'dahr',
  83: 'tathfif',
  87: 'ala',
  93: 'dhuha',
  94: 'insyirah alam nasyrah',
  98: 'bayinah',
  99: 'zilzal',
  103: 'ashr',
  106: 'quraisy',
  111: 'lahab',
  112: 'tauhid',
};

const INDEX = SURAHS.map((surah) => ({
  surah,
  name: `${simplifyLatin(surah.name)} ${simplifyLatin(ALIASES[surah.number] ?? '')}`,
  meaning: surah.meaning.toLowerCase(),
}));

export function searchSurahs(query: string): readonly Surah[] {
  const trimmed = query.trim();
  if (trimmed === '') return SURAHS;
  if (/^\d+$/.test(trimmed)) return SURAHS.filter((s) => String(s.number).startsWith(trimmed));
  const name = simplifyLatin(trimmed);
  const meaning = trimmed.toLowerCase();
  return INDEX.filter(
    (entry) =>
      (name !== '' && entry.name.includes(name)) || (meaning.length > 2 && entry.meaning.includes(meaning)),
  ).map((entry) => entry.surah);
}

export type Place = { type: 'ayah'; ref: AyahRef } | { type: 'page'; page: number };

/** Mengenali "2:255", "18 10", dan "hal 50". */
export function findPlace(query: string): Place | null {
  const page = /^\s*(?:hal|halaman|hlm)\.?\s*(\d{1,3})\s*$/i.exec(query);
  if (page) {
    const number = Number(page[1]);
    return number >= 1 && number <= TOTAL_PAGES ? { type: 'page', page: number } : null;
  }
  const pair = /^\s*(\d{1,3})\s*[:. ]\s*(\d{1,3})\s*$/.exec(query);
  if (!pair) return null;
  const surah = SURAHS[Number(pair[1]) - 1];
  const ayah = Number(pair[2]);
  if (!surah || ayah < 1 || ayah > surah.ayahCount) return null;
  return { type: 'ayah', ref: { surah: surah.number, ayah } };
}
