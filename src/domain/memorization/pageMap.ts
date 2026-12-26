import { JUZ_STARTS } from '../quran/juz';
import { pageOf, pageRange, TOTAL_PAGES } from '../quran/mushaf';
import { strengthOf, type MemoryBook } from './schedule';

/** Peta 604 halaman: satu kolom per juz (kanan ke kiri), satu kotak per halaman. */
export const MAP_COLUMNS = 30;

const COLUMN_STARTS = JUZ_STARTS.map((start, i) => (i === 0 ? 1 : firstPageOfJuz(pageOf(start), i)));

/** Halaman yang memuat pergantian juz di tengahnya tetap milik juz sebelumnya. */
function firstPageOfJuz(page: number, juzIndex: number): number {
  const { from } = pageRange(page);
  const start = JUZ_STARTS[juzIndex];
  return from.surah === start.surah && from.ayah === start.ayah ? page : page + 1;
}

export interface MapCell {
  readonly page: number;
  readonly column: number;
  readonly row: number;
}

export const MAP_CELLS: readonly MapCell[] = Array.from({ length: TOTAL_PAGES }, (_, i) => {
  const page = i + 1;
  let column = 0;
  while (column + 1 < MAP_COLUMNS && COLUMN_STARTS[column + 1] <= page) column++;
  return { page, column, row: page - COLUMN_STARTS[column] };
});

export const MAP_ROWS = Math.max(...MAP_CELLS.map((cell) => cell.row)) + 1;

export function pageAt(column: number, row: number): number | null {
  return MAP_CELLS.find((cell) => cell.column === column && cell.row === row)?.page ?? null;
}

/** Tingkat kekuatan 0-4 untuk setiap halaman, indeks 0 = halaman 1. */
export function pageStrengths(book: MemoryBook): number[] {
  if (Object.keys(book).length === 0) return new Array<number>(TOTAL_PAGES).fill(0);
  return MAP_CELLS.map(({ page }) => {
    const { from, to } = pageRange(page);
    return strengthOf(book, from, to);
  });
}
