import { getSurah, TOTAL_SURAHS } from '../quran/surahs';

/** Hafalan yang ditulis pengguna: dari surah `from` sampai surah `to` menurut urutan mushaf. */
export interface SurahSpan {
  readonly from: number;
  readonly to: number;
}

/** Urutan bebas: orang biasa menyebut "dari An-Nas sampai Ad-Dhuha". */
export const createSpan = (a: number, b: number): SurahSpan => ({ from: Math.min(a, b), to: Math.max(a, b) });

/** Menggabungkan rentang yang bertumpuk atau bersambung, urut mushaf. */
export function mergeSpans(spans: readonly SurahSpan[]): readonly SurahSpan[] {
  const merged: SurahSpan[] = [];
  for (const span of [...spans].sort((a, b) => a.from - b.from)) {
    const last = merged[merged.length - 1];
    if (last && span.from <= last.to + 1)
      merged[merged.length - 1] = { ...last, to: Math.max(last.to, span.to) };
    else merged.push(span);
  }
  return merged;
}

export const removeSpan = (spans: readonly SurahSpan[], target: SurahSpan): readonly SurahSpan[] =>
  spans.filter((span) => span.from !== target.from || span.to !== target.to);

/** Mengubah nomor surah lepas, misalnya dari catatan setoran, menjadi rentang. */
export const spansOf = (surahs: readonly number[]): readonly SurahSpan[] =>
  mergeSpans(surahs.map((surah) => ({ from: surah, to: surah })));

export function surahsIn(spans: readonly SurahSpan[]): readonly number[] {
  return mergeSpans(spans).flatMap(({ from, to }) => {
    const start = Math.max(1, from);
    const end = Math.min(TOTAL_SURAHS, to);
    return Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i);
  });
}

export function formatSpan({ from, to }: SurahSpan): string {
  return from === to ? getSurah(from).name : `${getSurah(from).name} sampai ${getSurah(to).name}`;
}
