export interface AyahRef {
  readonly surah: number;
  readonly ayah: number;
}

export interface Surah {
  readonly number: number;
  readonly name: string;
  readonly arabic: string;
  readonly meaning: string;
  readonly ayahCount: number;
  readonly revelation: 'Makkiyah' | 'Madaniyah';
  /** Indeks global (0-6235) ayat pertama surah ini. */
  readonly firstIndex: number;
}

/** Bentuk ringkas berkas `src/data/quran/surah/NNN.json`. */
export interface SurahChunk {
  /** Teks Utsmani beserta tanda waqaf. */
  readonly t: readonly string[];
  /** Terjemahan Kementerian Agama RI. */
  readonly i: readonly string[];
  /** Cara baca Latin menurut transliterasi Kementerian Agama RI. */
  readonly l: readonly string[];
  /** Kata imla'i dipisah spasi, sejajar dengan kata pada `t`. */
  readonly k: readonly string[];
  /** Anotasi tajwid rata: [aturan, awal, akhir, aturan, awal, akhir, ...]. */
  readonly j: readonly (readonly number[])[];
}

export interface Ayah extends AyahRef {
  readonly text: string;
  readonly translation: string;
  readonly latin: string;
  readonly words: readonly string[];
  readonly imlai: readonly string[];
  readonly tajweed: readonly number[];
}
