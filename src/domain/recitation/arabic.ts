/** Penyeragaman huruf Arab untuk membandingkan hasil pengenalan suara dengan teks ayat. */

const NON_LETTERS = /[^\u0621-\u063A\u0641-\u064A\u0671]/g;

export function normalizeWord(word: string): string {
  return word
    .normalize('NFC')
    .replace(NON_LETTERS, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, 'ا')
    .replace(/ى|ئ/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ة/g, 'ه')
    .replace(/ء/g, '');
}

/** Memecah transkrip menjadi kata yang sudah diseragamkan; bunyi pengisi dibuang. */
export function tokenize(transcript: string): string[] {
  return transcript
    .split(/\s+/)
    .map(normalizeWord)
    .filter((word) => word.length > 0 && !FILLERS.has(word));
}

// Jangan tambahkan "امم" atau "مم": keduanya kata Al-Qur'an (6:38, 86:5).
const FILLERS = new Set(['اه', 'اا', 'ااا']);

/** Nama huruf untuk ayat pembuka seperti الم yang dibaca "alif lam mim". */
const LETTER_NAMES: Record<string, string> = {
  ا: 'الف',
  ل: 'لام',
  م: 'ميم',
  ص: 'صاد',
  ر: 'را',
  ك: 'كاف',
  ه: 'ها',
  ي: 'يا',
  ع: 'عين',
  ط: 'طا',
  س: 'سين',
  ح: 'حا',
  ق: 'قاف',
  ن: 'نون',
};

/** Huruf muqaththa'ah: surah -> [ayat, bentuk tulis]. */
const MUQATTAAT: Record<string, string> = {
  '2:1': 'الم',
  '3:1': 'الم',
  '7:1': 'المص',
  '10:1': 'الر',
  '11:1': 'الر',
  '12:1': 'الر',
  '13:1': 'المر',
  '14:1': 'الر',
  '15:1': 'الر',
  '19:1': 'كهيعص',
  '20:1': 'طه',
  '26:1': 'طسم',
  '27:1': 'طس',
  '28:1': 'طسم',
  '29:1': 'الم',
  '30:1': 'الم',
  '31:1': 'الم',
  '32:1': 'الم',
  '36:1': 'يس',
  '38:1': 'ص',
  '40:1': 'حم',
  '41:1': 'حم',
  '42:1': 'حم',
  '42:2': 'عسق',
  '43:1': 'حم',
  '44:1': 'حم',
  '45:1': 'حم',
  '46:1': 'حم',
  '50:1': 'ق',
  '68:1': 'ن',
};

export interface SpokenWord {
  /** Bentuk yang diterima, sudah diseragamkan. */
  readonly forms: readonly string[];
  /** Jumlah kata transkrip terbanyak yang mungkin mewakili satu kata ini. */
  readonly maxTokens: number;
}

export function toSpokenWord(surah: number, ayah: number, word: number, imlai: string): SpokenWord {
  const written = normalizeWord(imlai);
  const opening = word === 0 ? MUQATTAAT[`${surah}:${ayah}`] : undefined;
  if (!opening) return { forms: [written], maxTokens: 2 };
  const names = [...opening].map((letter) => LETTER_NAMES[letter]);
  return { forms: [written, names.join('')], maxTokens: Math.max(2, names.length) };
}

export type Strictness = 'santai' | 'normal' | 'ketat';

interface StrictnessRule {
  /** Kemiripan minimum (0-1) agar kata dianggap sama. */
  readonly threshold: number;
  /** Jarak maksimum untuk kata pendek (tiga huruf atau kurang). */
  readonly shortDistance: number;
  readonly confusableCost: number;
  readonly vowelCost: number;
}

const RULES: Record<Strictness, StrictnessRule> = {
  santai: { threshold: 0.6, shortDistance: 0.6, confusableCost: 0.35, vowelCost: 0.4 },
  normal: { threshold: 0.7, shortDistance: 0.5, confusableCost: 0.5, vowelCost: 0.5 },
  ketat: { threshold: 0.85, shortDistance: 0, confusableCost: 1, vowelCost: 0.8 },
};

// Pasangan huruf yang sering tertukar oleh mesin pengenal suara.
const CONFUSABLE = new Set(
  ['سص', 'سث', 'صث', 'زذ', 'زظ', 'ذظ', 'ضظ', 'ضد', 'طت', 'قك', 'حه', 'دت'].flatMap((p) => [p, p[1] + p[0]]),
);
const VOWELS = 'اوي';

export function isSameWord(heard: string, expected: string, level: Strictness): boolean {
  if (heard === expected) return true;
  const rule = RULES[level];
  const longest = Math.max(heard.length, expected.length);
  // Batas bawah jarak edit: beda panjang saja sudah terlalu jauh.
  if (Math.abs(heard.length - expected.length) * rule.vowelCost > longest * (1 - rule.threshold)) {
    return false;
  }
  const distance = weightedDistance(heard, expected, rule);
  if (Math.min(heard.length, expected.length) <= 3) return distance <= rule.shortDistance;
  return 1 - distance / longest >= rule.threshold;
}

function weightedDistance(a: string, b: string, rule: StrictnessRule): number {
  const gap = (letter: string) => (VOWELS.includes(letter) ? rule.vowelCost : 1);
  let previous = [0];
  for (let j = 0; j < b.length; j++) previous.push(previous[j] + gap(b[j]));
  for (let i = 0; i < a.length; i++) {
    const current = [previous[0] + gap(a[i])];
    for (let j = 0; j < b.length; j++) {
      const swap = a[i] === b[j] ? 0 : CONFUSABLE.has(a[i] + b[j]) ? rule.confusableCost : 1;
      current.push(Math.min(previous[j] + swap, previous[j + 1] + gap(a[i]), current[j] + gap(b[j])));
    }
    previous = current;
  }
  return previous[b.length];
}
