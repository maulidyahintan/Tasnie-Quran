import mushafData from '../../data/quran/mushaf.json';
import { fromIndex, toIndex } from './refs';
import type { AyahRef } from './types';

/**
 * Tata letak 604 halaman, 15 baris, mengikuti mushaf Madinah.
 * Susunan barisnya sama dengan mushaf cetak supaya ingatan letak ayat ikut terbantu.
 */
type RawLine =
  readonly ['s', number] | readonly ['b'] | readonly ['w', start: number, width: number, tokens: number];

interface MushafFile {
  readonly pageStarts: readonly (readonly [number, number])[];
  readonly wordCounts: readonly number[];
  readonly pages: readonly (readonly RawLine[])[];
}

const DATA = mushafData as unknown as MushafFile;

export const TOTAL_PAGES = 604;

export interface WordRef {
  readonly ref: AyahRef;
  /** Urutan kata di dalam ayat, mulai 0. */
  readonly word: number;
  readonly isLast: boolean;
}

export type MushafLine =
  | { readonly type: 'surah'; readonly surah: number }
  | { readonly type: 'basmalah' }
  | {
      readonly type: 'words';
      readonly words: readonly WordRef[];
      /** Lebar alami baris dalam satuan em font Amiri Quran. */
      readonly width: number;
      readonly tokens: number;
    };

const wordOffsets: number[] = [0];
for (const count of DATA.wordCounts) wordOffsets.push(wordOffsets[wordOffsets.length - 1] + count);

const pageIndexes = DATA.pageStarts.map(([surah, ayah]) => toIndex({ surah, ayah }));

function assertPage(page: number): void {
  if (!Number.isInteger(page) || page < 1 || page > TOTAL_PAGES) {
    throw new RangeError(`Halaman ${page} tidak ada`);
  }
}

/** Pencarian biner: posisi terakhir dengan nilai <= target. */
function lastAtMost(values: readonly number[], target: number): number {
  let low = 0;
  let high = values.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (values[middle] <= target) low = middle;
    else high = middle - 1;
  }
  return low;
}

export function pageOf(ref: AyahRef): number {
  return lastAtMost(pageIndexes, toIndex(ref)) + 1;
}

export function pageRange(page: number): { from: AyahRef; to: AyahRef } {
  assertPage(page);
  const start = pageIndexes[page - 1];
  const end = page === TOTAL_PAGES ? DATA.wordCounts.length : pageIndexes[page];
  return { from: fromIndex(start), to: fromIndex(end - 1) };
}

function wordsBetween(start: number, end: number): WordRef[] {
  const words: WordRef[] = [];
  let ayahIndex = lastAtMost(wordOffsets, start);
  for (let position = start; position < end; position++) {
    while (wordOffsets[ayahIndex + 1] <= position) ayahIndex++;
    words.push({
      ref: fromIndex(ayahIndex),
      word: position - wordOffsets[ayahIndex],
      isLast: position === wordOffsets[ayahIndex + 1] - 1,
    });
  }
  return words;
}

function firstWordOfPage(page: number): number {
  if (page > TOTAL_PAGES) return wordOffsets[wordOffsets.length - 1];
  for (const line of DATA.pages[page - 1]) if (line[0] === 'w') return line[1];
  throw new Error(`Halaman ${page} tidak memiliki ayat`);
}

const lineCache = new Map<number, readonly MushafLine[]>();

export function getPageLines(page: number): readonly MushafLine[] {
  assertPage(page);
  const cached = lineCache.get(page);
  if (cached) return cached;

  const raw = DATA.pages[page - 1];
  const lines = raw.map((line, i): MushafLine => {
    if (line[0] === 's') return { type: 'surah', surah: line[1] };
    if (line[0] === 'b') return { type: 'basmalah' };
    const next = raw.slice(i + 1).find((candidate) => candidate[0] === 'w');
    const end = next?.[0] === 'w' ? next[1] : firstWordOfPage(page + 1);
    return { type: 'words', words: wordsBetween(line[1], end), width: line[2], tokens: line[3] };
  });
  lineCache.set(page, lines);
  return lines;
}
