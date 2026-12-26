import { rulesInWord, type TajweedRule } from './tajweed';
import type { Ayah } from './types';

export interface AyahRule {
  readonly rule: TajweedRule;
  /** Indeks kata tempat hukum ini muncul, tanpa pengulangan. */
  readonly words: readonly number[];
}

/** Penanda yang tidak perlu dijelaskan satu per satu karena ada di hampir tiap kata. */
const TRIVIAL: ReadonlySet<TajweedRule> = new Set<TajweedRule>(['hamzat_wasl', 'silent', 'madd_2']);

/** Hukum tajwid apa saja yang ada dalam satu ayat, urut kemunculannya. */
export function rulesInAyah({ words, tajweed }: Pick<Ayah, 'words' | 'tajweed'>): readonly AyahRule[] {
  const found = new Map<TajweedRule, number[]>();
  words.forEach((_, index) => {
    for (const rule of rulesInWord(words, tajweed, index)) {
      if (TRIVIAL.has(rule)) continue;
      const list = found.get(rule);
      if (list) list.push(index);
      else found.set(rule, [index]);
    }
  });
  return [...found].map(([rule, list]) => ({ rule, words: list }));
}
