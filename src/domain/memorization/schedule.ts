import { fromIndex, toIndex } from '../quran/refs';
import type { AyahRef } from '../quran/types';

/**
 * Penjadwalan murojaah dengan jarak yang makin renggang (sistem Leitner).
 * Ayat yang lancar naik tingkat dan diulang lebih jarang; ayat yang salah turun
 * dan segera diulang.
 */
export interface MemoryRecord {
  /** 0 = baru atau baru saja salah, 6 = sangat kuat. */
  readonly level: number;
  /** Nomor hari (lihat `dayNumber`) saat ayat perlu diulang. */
  readonly due: number;
  readonly lastDay: number;
  readonly lapses: number;
}

/** Jarak hari menuju murojaah berikutnya untuk tiap tingkat. */
export const INTERVALS = [1, 2, 4, 7, 14, 30, 60] as const;
export const MAX_LEVEL = INTERVALS.length - 1;

export type Grade = 'lancar' | 'ragu' | 'salah';

/** Hari kalender setempat sebagai bilangan bulat, aman terhadap perubahan jam. */
export function dayNumber(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
}

export function gradeFor(mistakes: number, hints: number): Grade {
  if (mistakes > 0) return 'salah';
  return hints > 0 ? 'ragu' : 'lancar';
}

export function review(record: MemoryRecord | undefined, grade: Grade, today: number): MemoryRecord {
  const level = record?.level ?? 0;
  const lapses = record?.lapses ?? 0;
  if (grade === 'salah') {
    return { level: Math.max(0, level - 2), due: today + 1, lastDay: today, lapses: lapses + 1 };
  }
  if (grade === 'ragu') {
    return { level, due: today + INTERVALS[Math.max(0, level - 1)], lastDay: today, lapses };
  }
  // Mengulang berkali-kali pada hari yang sama tidak menaikkan tingkat lagi.
  const alreadyRaised = record?.lastDay === today && record.level > 0;
  const next = alreadyRaised ? level : Math.min(MAX_LEVEL, level + 1);
  return { level: next, due: today + INTERVALS[next], lastDay: today, lapses };
}

/** Catatan hafalan dikunci dengan indeks global ayat (0-6235). */
export type MemoryBook = Readonly<Record<number, MemoryRecord>>;

export interface DueRange {
  readonly from: AyahRef;
  readonly to: AyahRef;
  readonly count: number;
}

/** Ayat yang jatuh tempo, digabung menjadi rentang berurutan dalam surah yang sama. */
export function dueRanges(book: MemoryBook, today: number, maxPerRange = 10): DueRange[] {
  const due = Object.keys(book)
    .map(Number)
    .filter((index) => book[index].due <= today)
    .sort((a, b) => a - b);

  const ranges: DueRange[] = [];
  let start = -1;
  let previous = -1;
  const close = () => {
    if (start < 0) return;
    ranges.push({ from: fromIndex(start), to: fromIndex(previous), count: previous - start + 1 });
  };
  for (const index of due) {
    const continues =
      start >= 0 &&
      index === previous + 1 &&
      index - start < maxPerRange &&
      fromIndex(index).surah === fromIndex(start).surah;
    if (!continues) {
      close();
      start = index;
    }
    previous = index;
  }
  close();
  return ranges;
}

/** Tingkat 0-4 untuk pewarnaan peta hafalan satu halaman/rentang. */
export function strengthOf(book: MemoryBook, from: AyahRef, to: AyahRef): number {
  const start = toIndex(from);
  const end = toIndex(to);
  let sum = 0;
  let memorized = 0;
  for (let i = start; i <= end; i++) {
    const record = book[i];
    if (!record) continue;
    memorized += 1;
    sum += record.level + 1;
  }
  if (memorized === 0) return 0;
  const average = sum / ((end - start + 1) * (MAX_LEVEL + 1));
  return Math.max(1, Math.ceil(average * 4));
}
