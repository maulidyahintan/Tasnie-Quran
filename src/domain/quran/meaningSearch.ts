import { getAyahs } from './repository';
import { SURAHS } from './surahs';
import type { AyahRef } from './types';

export interface MeaningMatch extends AyahRef {
  readonly translation: string;
}

export const MIN_QUERY = 3;
const SURAHS_PER_STEP = 6;

const fold = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[\u2018\u2019']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Kata pendek dicocokkan dari awal kata, supaya "api" tidak menemukan "tetapi". */
const LOOSE_FROM = 4;

/** Semua kata harus ada. Kata berimbuhan ikut ditemukan: "sabar" juga menemukan "bersabarlah". */
export function matcher(query: string): (text: string) => boolean {
  const words = fold(query).split(' ').filter(Boolean);
  return (text) => {
    const target = ` ${fold(text)}`;
    return words.every((word) => target.includes(word.length < LOOSE_FROM ? ` ${word}` : word));
  };
}

/**
 * Mencari kata pada terjemahan. Dikerjakan bertahap (beberapa surah sekali
 * jalan) agar layar tidak macet saat data surah pertama kali dimuat.
 */
export function* searchMeaning(query: string, limit: number): Generator<readonly MeaningMatch[]> {
  const matches = matcher(query);
  const found: MeaningMatch[] = [];
  for (let i = 0; i < SURAHS.length && found.length < limit; i++) {
    for (const { surah, ayah, translation } of getAyahs(SURAHS[i].number)) {
      if (found.length < limit && matches(translation)) found.push({ surah, ayah, translation });
    }
    if ((i + 1) % SURAHS_PER_STEP === 0) yield [...found];
  }
  yield [...found];
}

/** Potongan terjemahan untuk ditebalkan: [teks, cocok]. */
export function highlight(text: string, query: string): readonly (readonly [string, boolean])[] {
  const words = fold(query).split(' ').filter(Boolean);
  if (words.length === 0) return [[text, false]];
  const patterns = words.map((word) => (word.length < LOOSE_FROM ? word : `[a-z0-9]*${word}`));
  const pattern = new RegExp(`(?<![a-z0-9])(?:${patterns.join('|')})[a-z0-9]*`, 'gi');
  const parts: [string, boolean][] = [];
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > cursor) parts.push([text.slice(cursor, match.index), false]);
    parts.push([match[0], true]);
    cursor = match.index + match[0].length;
  }
  if (cursor < text.length) parts.push([text.slice(cursor), false]);
  return parts;
}
