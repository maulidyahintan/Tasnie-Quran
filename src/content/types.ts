import type { AyahRef } from '../domain/quran/types';

/**
 * Contoh selalu berupa rujukan ke mushaf, bukan teks yang diketik ulang.
 * `find` adalah ejaan imla'i kata yang dicari; teks yang tampil tetap diambil
 * dari data Utsmani. Uji otomatis memastikan setiap contoh benar-benar ada.
 */
export interface Example extends AyahRef {
  readonly find: string;
  readonly note?: string;
}

export const ex = (surah: number, ayah: number, find: string, note?: string): Example => ({
  surah,
  ayah,
  find,
  note,
});

export interface Rule {
  readonly id: string;
  readonly title: string;
  readonly arabic?: string;
  readonly text: string;
  /** Huruf yang terkait, dipisah spasi. */
  readonly letters?: string;
  /** Panjang bacaan, misalnya "4 atau 5 harakat". */
  readonly length?: string;
  readonly examples: readonly Example[];
}

export interface Lesson {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly intro: string;
  readonly rules: readonly Rule[];
  readonly closing?: string;
}
