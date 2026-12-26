import repeatedIndexes from '../../data/quran/repeated.json';
import { pickInt, shuffle, type Random } from '../../utils/random';
import { toIndex } from '../quran/refs';
import { getAyah, getAyahs } from '../quran/repository';
import { SURAHS, getSurah } from '../quran/surahs';
import type { Ayah, AyahRef } from '../quran/types';

export type QuizKind = 'lanjutkan' | 'sebelumnya' | 'lengkapi' | 'surah' | 'simak';

export interface QuizOption {
  readonly id: string;
  readonly label: string;
  readonly arabic: boolean;
}

export interface QuizQuestion {
  readonly id: string;
  readonly kind: QuizKind;
  readonly ayah: AyahRef;
  /** Kata yang dikosongkan, hanya untuk jenis "lengkapi". */
  readonly blank: number | null;
  readonly options: readonly QuizOption[];
  readonly answerId: string;
  /** Ayat yang diputar/ditampilkan setelah menjawab. */
  readonly reveal: AyahRef;
}

const REPEATED = new Set<number>(repeatedIndexes);
const OPTION_COUNT = 4;
const MAX_TRIES = 60;
const MARKS = /[\u06D6-\u06DC\u06DE\u06E9\u00A0]/g;

export const stripMarks = (text: string): string => text.replace(MARKS, '');

const textKey = (ayah: Ayah): string => ayah.imlai.join(' ');

export function createQuiz(
  kinds: readonly QuizKind[],
  /** Nomor surah yang boleh dijadikan soal. */
  surahs: readonly number[],
  count: number,
  random: Random,
): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  const used = new Set<string>();
  let failures = 0;
  while (questions.length < count && failures < MAX_TRIES) {
    const kind = kinds[questions.length % kinds.length];
    const question = createQuestion(kind, surahs, random);
    if (!question || used.has(question.id)) {
      failures += 1;
      continue;
    }
    failures = 0;
    used.add(question.id);
    questions.push(question);
  }
  return questions;
}

function createQuestion(kind: QuizKind, surahs: readonly number[], random: Random): QuizQuestion | null {
  const surah = surahs[pickInt(random, surahs.length)];
  const ref = { surah, ayah: 1 + pickInt(random, getSurah(surah).ayahCount) };
  const index = toIndex(ref);
  const id = `${kind}-${index}`;

  if (kind === 'lengkapi') return createBlank(id, ref, random);
  // Teks yang berulang di Al-Qur'an punya lebih dari satu jawaban benar.
  if (REPEATED.has(index)) return null;
  if (kind === 'surah') return createSurahQuestion(id, ref, random);

  const step = kind === 'sebelumnya' ? -1 : 1;
  const answerRef = { surah: ref.surah, ayah: ref.ayah + step };
  if (answerRef.ayah < 1 || answerRef.ayah > getSurah(ref.surah).ayahCount) return null;
  return createNeighbour(id, kind, ref, answerRef, random);
}

function createNeighbour(
  id: string,
  kind: QuizKind,
  prompt: AyahRef,
  answerRef: AyahRef,
  random: Random,
): QuizQuestion | null {
  const answer = getAyah(answerRef);
  const taken = new Set([textKey(answer), textKey(getAyah(prompt))]);
  const distractors: Ayah[] = [];
  const candidates = shuffle(nearbyAyahs(answerRef), random).sort(
    (a, b) => lengthGap(a, answer) - lengthGap(b, answer),
  );
  for (const candidate of candidates) {
    if (distractors.length === OPTION_COUNT - 1) break;
    const key = textKey(candidate);
    if (taken.has(key)) continue;
    taken.add(key);
    distractors.push(candidate);
  }
  if (distractors.length < OPTION_COUNT - 1) return null;
  return {
    id,
    kind,
    ayah: prompt,
    blank: null,
    options: shuffle([answer, ...distractors], random).map((ayah) => ({
      id: optionId(ayah),
      label: ayah.text,
      arabic: true,
    })),
    answerId: optionId(answer),
    reveal: answerRef,
  };
}

function createBlank(id: string, ref: AyahRef, random: Random): QuizQuestion | null {
  const ayah = getAyah(ref);
  const eligible = ayah.imlai.flatMap((word, i) => (word.length >= 3 ? [i] : []));
  if (ayah.words.length < 3 || eligible.length === 0) return null;
  const blank = eligible[pickInt(random, eligible.length)];
  const answer = stripMarks(ayah.words[blank]);

  const taken = new Set([ayah.imlai[blank]]);
  const options: string[] = [answer];
  for (const source of shuffle(nearbyAyahs(ref), random)) {
    if (options.length === OPTION_COUNT) break;
    const pick = pickInt(random, source.words.length);
    const imlai = source.imlai[pick];
    if (imlai.length < 3 || taken.has(imlai)) continue;
    taken.add(imlai);
    options.push(stripMarks(source.words[pick]));
  }
  if (options.length < OPTION_COUNT) return null;
  return {
    id: `${id}-${blank}`,
    kind: 'lengkapi',
    ayah: ref,
    blank,
    options: shuffle(options, random).map((word) => ({ id: word, label: word, arabic: true })),
    answerId: answer,
    reveal: ref,
  };
}

function createSurahQuestion(id: string, ref: AyahRef, random: Random): QuizQuestion {
  const near = SURAHS.filter((s) => s.number !== ref.surah && Math.abs(s.number - ref.surah) <= 8);
  const numbers = [
    ref.surah,
    ...shuffle(near, random)
      .slice(0, OPTION_COUNT - 1)
      .map((s) => s.number),
  ];
  return {
    id,
    kind: 'surah',
    ayah: ref,
    blank: null,
    options: shuffle(numbers, random).map((n) => ({
      id: String(n),
      label: getSurah(n).name,
      arabic: false,
    })),
    answerId: String(ref.surah),
    reveal: ref,
  };
}

const optionId = (ayah: Ayah): string => `${ayah.surah}:${ayah.ayah}`;

const lengthGap = (a: Ayah, b: Ayah): number =>
  // Dibulatkan agar beberapa kandidat setara dan urutannya tetap acak.
  Math.floor(Math.abs(a.words.length - b.words.length) / 3);

/** Kandidat pengecoh: surah yang sama, ditambah surah tetangga bila surahnya pendek. */
function nearbyAyahs(ref: AyahRef): Ayah[] {
  const pool = [...getAyahs(ref.surah)];
  for (let distance = 1; pool.length < 24 && distance <= 4; distance++) {
    for (const surah of [ref.surah - distance, ref.surah + distance]) {
      if (surah >= 1 && surah <= SURAHS.length) pool.push(...getAyahs(surah));
    }
  }
  return pool;
}
