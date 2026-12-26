/**
 * Aturan tajwid pada data anotasi. Urutannya HARUS sama dengan TAJWEED_RULES
 * di scripts/build-quran-data.mjs.
 */
export const TAJWEED_RULES = [
  'hamzat_wasl',
  'silent',
  'lam_shamsiyyah',
  'madd_2',
  'madd_246',
  'madd_muttasil',
  'madd_munfasil',
  'madd_6',
  'ghunnah',
  'ikhfa',
  'ikhfa_shafawi',
  'iqlab',
  'idghaam_ghunnah',
  'idghaam_no_ghunnah',
  'idghaam_shafawi',
  'idghaam_mutajanisayn',
  'idghaam_mutaqaribayn',
  'qalqalah',
] as const;

export type TajweedRule = (typeof TAJWEED_RULES)[number];

/** Kelompok warna. Aturan yang cara bacanya sekeluarga berbagi warna. */
export type TajweedGroup =
  'silent' | 'madd2' | 'madd246' | 'madd45' | 'madd6' | 'ghunnah' | 'ikhfa' | 'iqlab' | 'idgham' | 'qalqalah';

export const RULE_GROUP: Record<TajweedRule, TajweedGroup> = {
  hamzat_wasl: 'silent',
  silent: 'silent',
  lam_shamsiyyah: 'silent',
  madd_2: 'madd2',
  madd_246: 'madd246',
  madd_muttasil: 'madd45',
  madd_munfasil: 'madd45',
  madd_6: 'madd6',
  ghunnah: 'ghunnah',
  ikhfa: 'ikhfa',
  ikhfa_shafawi: 'ikhfa',
  iqlab: 'iqlab',
  idghaam_ghunnah: 'idgham',
  idghaam_no_ghunnah: 'idgham',
  idghaam_shafawi: 'idgham',
  idghaam_mutajanisayn: 'idgham',
  idghaam_mutaqaribayn: 'idgham',
  qalqalah: 'qalqalah',
};

export interface TextSegment {
  readonly text: string;
  readonly group: TajweedGroup | null;
}

// Harakat, tanda kecil Al-Qur'an, dan tatwil: harus menempel pada huruf sebelumnya.
const COMBINING = /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/;
const LAM = '\u0644';
const ALEFS = '\u0627\u0622\u0623\u0625\u0671';

/**
 * Batas gugus: huruf dasar beserta seluruh tandanya. Lam + alif digabung karena
 * keduanya dibentuk sebagai satu ligatur; memisahkannya merusak bentuk huruf.
 */
function clusterStarts(text: string): boolean[] {
  const starts = new Array<boolean>(text.length + 1).fill(false);
  starts[0] = true;
  starts[text.length] = true;
  let base = text[0];
  for (let i = 1; i < text.length; i++) {
    if (COMBINING.test(text[i])) continue;
    const joinsLam = base === LAM && ALEFS.includes(text[i]);
    starts[i] = !joinsLam;
    base = text[i];
  }
  return starts;
}

/** Memecah teks ayat menjadi potongan berwarna tanpa mengubah satu karakter pun. */
export function segmentText(text: string, annotations: readonly number[]): TextSegment[] {
  if (annotations.length === 0) return [{ text, group: null }];

  const starts = clusterStarts(text);
  const groups = new Array<TajweedGroup | null>(text.length).fill(null);
  for (let i = 0; i < annotations.length; i += 3) {
    const group = RULE_GROUP[TAJWEED_RULES[annotations[i]]];
    let from = annotations[i + 1];
    let to = annotations[i + 2];
    while (from > 0 && !starts[from]) from--;
    while (to < text.length && !starts[to]) to++;
    for (let c = from; c < to; c++) if (text[c] !== ' ') groups[c] = group;
  }

  const segments: TextSegment[] = [];
  let begin = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || (groups[i] !== groups[begin] && starts[i])) {
      segments.push({ text: text.slice(begin, i), group: groups[begin] });
      begin = i;
    }
  }
  return segments;
}

/** Anotasi untuk satu kata, dengan offset yang sudah relatif terhadap kata itu. */
export function wordAnnotations(
  words: readonly string[],
  annotations: readonly number[],
  wordIndex: number,
): number[] {
  let start = 0;
  for (let i = 0; i < wordIndex; i++) start += words[i].length + 1;
  const end = start + words[wordIndex].length;
  const result: number[] = [];
  for (let i = 0; i < annotations.length; i += 3) {
    const from = Math.max(annotations[i + 1], start);
    const to = Math.min(annotations[i + 2], end);
    if (from < to) result.push(annotations[i], from - start, to - start);
  }
  return result;
}

export function rulesInWord(
  words: readonly string[],
  annotations: readonly number[],
  wordIndex: number,
): TajweedRule[] {
  const found = wordAnnotations(words, annotations, wordIndex);
  const rules = new Set<TajweedRule>();
  for (let i = 0; i < found.length; i += 3) rules.add(TAJWEED_RULES[found[i]]);
  return [...rules];
}
