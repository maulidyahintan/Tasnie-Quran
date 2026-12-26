import type { Ayah, AyahRef } from '../quran/types';
import { isSameWord, normalizeWord, toSpokenWord, type SpokenWord, type Strictness } from './arabic';

/**
 * Inti fitur menyimak. Modul ini murni (tanpa mikrofon, tanpa React) sehingga
 * seluruh perilakunya bisa diuji.
 *
 * Cara kerja: setiap kata yang terdengar dicocokkan dengan kata yang sedang
 * ditunggu. Bila tidak cocok, pelacak memeriksa kemungkinan berikut secara
 * berurutan: pembaca mengulang bacaan sebelumnya (wajar, bukan salah), melewati
 * kata, atau salah membaca.
 */
export type WordStatus = 'pending' | 'correct' | 'wrong' | 'missed' | 'hinted';

export interface PassageWord {
  readonly ref: AyahRef;
  readonly wordInAyah: number;
  readonly text: string;
  readonly spoken: SpokenWord;
  /** Awal surah: pembaca boleh memulai dengan ta'awudz dan basmalah. */
  readonly opensSurah: boolean;
}

export interface TrackerState {
  readonly position: number;
  readonly statuses: readonly WordStatus[];
  /** Kata terdengar yang belum cocok dengan apa pun sejak kata benar terakhir. */
  readonly stray: readonly string[];
  /** Posisi ulangan saat pembaca mundur, atau null. */
  readonly replayAt: number | null;
  /** Posisi pada bacaan pembuka (ta'awudz + basmalah). */
  readonly openingAt: number;
}

export interface Issue {
  readonly index: number;
  readonly kind: 'wrong' | 'missed';
  readonly heard: string;
}

export interface FeedOptions {
  /** true bila mesin suara sudah menetapkan hasil akhir untuk potongan ini. */
  readonly final: boolean;
  readonly level: Strictness;
}

export interface FeedResult {
  readonly state: TrackerState;
  readonly issues: readonly Issue[];
}

const MAX_SKIP = 4;
const MAX_REWIND = 20;
/** Banyaknya kata asing berturut-turut sebelum dianggap salah saat bacaan masih berlangsung. */
const STUCK_AFTER = 3;

const OPENING = 'أعوذ بالله من الشيطان الرجيم بسم الله الرحمن الرحيم'.split(' ').map(normalizeWord);

export function buildPassage(ayahs: readonly Ayah[]): PassageWord[] {
  return ayahs.flatMap((ayah) =>
    ayah.words.map((text, i) => ({
      ref: { surah: ayah.surah, ayah: ayah.ayah },
      wordInAyah: i,
      text,
      spoken: toSpokenWord(ayah.surah, ayah.ayah, i, ayah.imlai[i]),
      opensSurah: ayah.ayah === 1 && i === 0,
    })),
  );
}

export function createTracker(passage: readonly PassageWord[], position = 0): TrackerState {
  return {
    position,
    statuses: passage.map((_, i) => (i < position ? 'correct' : 'pending')),
    stray: [],
    replayAt: null,
    openingAt: 0,
  };
}

export const isComplete = (state: TrackerState): boolean => state.position >= state.statuses.length;

interface Match {
  readonly tokens: number;
  readonly words: number;
}

/** Mencocokkan token mulai `k` dengan kata ayat mulai `index`. */
function matchAt(
  passage: readonly PassageWord[],
  index: number,
  tokens: readonly string[],
  k: number,
  level: Strictness,
): Match | null {
  const word = passage[index];
  if (!word || k >= tokens.length) return null;
  const fits = (heard: string, expected: string) => isSameWord(heard, expected, level);

  if (word.spoken.forms.some((form) => fits(tokens[k], form))) return { tokens: 1, words: 1 };

  // Penggabungan harus hampir sama panjang. Tanpa syarat ini, kata pendek yang
  // terlewat (misalnya "في") tertutup oleh kemiripan kata di sebelahnya.
  const fitsJoined = (heard: string, expected: string) =>
    Math.abs(heard.length - expected.length) <= 1 && fits(heard, expected);

  // Satu kata ayat terdengar sebagai beberapa kata, misalnya "alif lam mim".
  for (let n = Math.min(word.spoken.maxTokens, tokens.length - k); n >= 2; n--) {
    const joined = tokens.slice(k, k + n).join('');
    if (word.spoken.forms.some((form) => fitsJoined(joined, form))) return { tokens: n, words: 1 };
  }

  // Dua kata ayat terdengar menyatu, misalnya "يا أيها".
  const next = passage[index + 1];
  if (next && fitsJoined(tokens[k], word.spoken.forms[0] + next.spoken.forms[0])) {
    return { tokens: 1, words: 2 };
  }
  return null;
}

export function feed(
  passage: readonly PassageWord[],
  start: TrackerState,
  tokens: readonly string[],
  { final, level }: FeedOptions,
): FeedResult {
  const statuses = [...start.statuses];
  const issues: Issue[] = [];
  let { position, replayAt, openingAt } = start;
  let stray = [...start.stray];

  let k = 0;
  while (k < tokens.length && position < passage.length) {
    const token = tokens[k];

    // Bacaan pembuka sebelum surah: ta'awudz, basmalah, atau keduanya.
    if (passage[position].opensSurah && openingAt < OPENING.length) {
      const step = OPENING.slice(openingAt, openingAt + 6).findIndex((w) => w === token);
      const expected = matchAt(passage, position, tokens, k, level);
      if (step >= 0 && (!expected || (openingAt > 0 && step === 0 && passage[position].ref.surah !== 1))) {
        openingAt += step + 1;
        k += 1;
        continue;
      }
    }

    const match = matchAt(passage, position, tokens, k, level);
    if (match) {
      for (let w = 0; w < match.words; w++) {
        if (statuses[position + w] === 'pending') statuses[position + w] = 'correct';
      }
      position += match.words;
      k += match.tokens;
      stray = [];
      replayAt = null;
      openingAt = 0;
      continue;
    }

    if (replayAt !== null && matchAt(passage, replayAt, tokens, k, level)) {
      replayAt = replayAt + 1 >= position ? null : replayAt + 1;
      k += 1;
      continue;
    }

    const skip = findSkip(passage, position, tokens, k, stray.length, final, level);
    if (skip === 'undecided') break; // tunggu kata berikutnya sebelum memutuskan
    if (skip) {
      const heard = stray.join(' ');
      for (let i = position; i < position + skip; i++) {
        const kind = stray.length > 0 ? 'wrong' : 'missed';
        if (statuses[i] === 'pending') statuses[i] = kind;
        issues.push({ index: i, kind, heard });
      }
      position += skip;
      stray = [];
      replayAt = null;
      continue;
    }

    const rewind = findRewind(passage, position, token, level);
    if (rewind !== null) {
      replayAt = rewind + 1 >= position ? null : rewind + 1;
      k += 1;
      continue;
    }

    // Kata terakhir pada hasil sementara bisa jadi belum selesai diucapkan.
    if (!final && k === tokens.length - 1) break;
    stray.push(token);
    k += 1;
  }

  // Bunyi pendek di ujung ucapan sering hanya desah napas, bukan bacaan.
  const meaningful = level === 'ketat' || stray.some((word) => word.length >= 3);
  const stuck = final ? stray.length > 0 && meaningful : stray.length >= STUCK_AFTER;
  if (stuck && position < passage.length) {
    issues.push({ index: position, kind: 'wrong', heard: stray.join(' ') });
    stray = [];
  }
  return { state: { position, statuses, stray, replayAt, openingAt }, issues };
}

/**
 * Mencari kata yang terlewat. Lompatan baru dipercaya bila kata sesudahnya juga
 * cocok, supaya kata umum seperti "من" tidak menimbulkan teguran keliru.
 */
function findSkip(
  passage: readonly PassageWord[],
  position: number,
  tokens: readonly string[],
  k: number,
  strayCount: number,
  final: boolean,
  level: Strictness,
): number | 'undecided' | null {
  for (let distance = 1; distance <= MAX_SKIP; distance++) {
    const target = position + distance;
    const match = matchAt(passage, target, tokens, k, level);
    if (!match) continue;
    const nextToken = k + match.tokens;
    const nextWord = target + match.words;
    if (nextToken < tokens.length) {
      if (nextWord >= passage.length) return distance;
      if (matchAt(passage, nextWord, tokens, nextToken, level)) return distance;
      continue;
    }
    if (!final) return 'undecided';
    // Akhir ucapan: percaya bila kata pengganti memang terdengar atau hanya selisih satu kata.
    const distinctive = passage[target].spoken.forms[0].length >= 4;
    if (distinctive && (strayCount > 0 || distance === 1)) return distance;
  }
  return null;
}

function findRewind(
  passage: readonly PassageWord[],
  position: number,
  token: string,
  level: Strictness,
): number | null {
  const limit = Math.max(0, position - MAX_REWIND);
  for (let i = position - 1; i >= limit; i--) {
    if (passage[i].spoken.forms.some((form) => isSameWord(token, form, level))) return i;
  }
  return null;
}

/** Membuka satu kata sebagai bantuan. Kata itu dicatat dibantu, bukan benar. */
export function hint(state: TrackerState): TrackerState {
  if (isComplete(state)) return state;
  const statuses = [...state.statuses];
  if (statuses[state.position] === 'pending') statuses[state.position] = 'hinted';
  return { ...state, statuses, position: state.position + 1, stray: [], replayAt: null };
}

/** Menandai kata salah tanpa maju, dipakai saat aplikasi menegur lalu meminta mengulang. */
export function markWrong(state: TrackerState, index: number): TrackerState {
  const statuses = [...state.statuses];
  if (statuses[index] === 'pending') statuses[index] = 'wrong';
  return { ...state, statuses };
}

/** Mundur ke kata tertentu agar pembaca mengulang dari sana. Catatan kesalahan tetap ada. */
export function rewindTo(state: TrackerState, index: number): TrackerState {
  const statuses = state.statuses.map((status, i) =>
    i > index && status !== 'correct' ? 'pending' : status,
  );
  return { position: index, statuses, stray: [], replayAt: null, openingAt: 0 };
}

export interface AyahScore {
  readonly ref: AyahRef;
  readonly total: number;
  readonly mistakes: number;
  readonly hints: number;
  readonly finished: boolean;
}

export function scoreByAyah(passage: readonly PassageWord[], state: TrackerState): AyahScore[] {
  const scores: { ref: AyahRef; total: number; mistakes: number; hints: number; finished: boolean }[] = [];
  passage.forEach((word, i) => {
    let score = scores[scores.length - 1];
    if (!score || score.ref.surah !== word.ref.surah || score.ref.ayah !== word.ref.ayah) {
      score = { ref: word.ref, total: 0, mistakes: 0, hints: 0, finished: true };
      scores.push(score);
    }
    const status = state.statuses[i];
    score.total += 1;
    if (status === 'wrong' || status === 'missed') score.mistakes += 1;
    if (status === 'hinted') score.hints += 1;
    if (i >= state.position) score.finished = false;
  });
  return scores;
}

/** Persentase kata yang dibaca benar tanpa bantuan dari kata yang sudah dilalui. */
export function accuracyOf(state: TrackerState): number {
  const done = state.statuses.filter((status) => status !== 'pending').length;
  if (done === 0) return 0;
  const correct = state.statuses.filter((status) => status === 'correct').length;
  return Math.round((correct / done) * 100);
}
