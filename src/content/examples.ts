import { getAyah } from '../domain/quran/repository';
import { normalizeWord } from '../domain/recitation/arabic';
import type { Example } from './types';

export interface ResolvedExample {
  readonly text: string;
  readonly wordIndex: number;
  readonly wordCount: number;
}

/** Mencari letak kata contoh di dalam ayat dan mengembalikan teks Utsmaninya. */
export function resolveExample(example: Example): ResolvedExample {
  const ayah = getAyah(example);
  const wanted = example.find.split(' ').map(normalizeWord);
  const words = ayah.imlai.map(normalizeWord);
  for (let start = 0; start + wanted.length <= words.length; start++) {
    if (wanted.every((word, i) => words[start + i] === word)) {
      return {
        text: ayah.words.slice(start, start + wanted.length).join(' '),
        wordIndex: start,
        wordCount: wanted.length,
      };
    }
  }
  throw new Error(`Contoh "${example.find}" tidak ada di ${example.surah}:${example.ayah}`);
}
