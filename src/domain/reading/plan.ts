import { pageOf, pageRange } from '../quran/mushaf';
import { toIndex } from '../quran/refs';
import { getSurah } from '../quran/surahs';
import type { AyahRef } from '../quran/types';

/**
 * Memilih bacaan shalat dari hafalan pengguna.
 *
 * Panjangnya mengikuti kebiasaan Nabi: Subuh dengan mufashshal panjang, Maghrib
 * yang pendek, Isya yang sedang (HR. An-Nasa'i no. 982). Dalam satu shalat
 * bacaan urut mushaf, dan bergilir tiap hari supaya seluruh hafalan terulang.
 */
export const PRAYERS = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'] as const;

export type Prayer = (typeof PRAYERS)[number];

/** Satu surah utuh, atau sebagian surah panjang (satu halaman mushaf). */
export interface Passage {
  readonly from: AyahRef;
  readonly to: AyahRef;
}

export interface PrayerReading {
  readonly prayer: Prayer;
  /** Rakaat pertama dan kedua. */
  readonly rakaat: readonly [Passage, Passage];
  /** Bacaan khusus yang dicontohkan Nabi untuk shalat ini. */
  readonly sunnah: boolean;
}

/** Berapa kali pengguna meminta bacaan lain untuk tiap shalat pada hari itu. */
export type Swaps = Readonly<Partial<Record<Prayer, number>>>;

type Length = 'panjang' | 'sedang' | 'pendek' | 'sebagian';

/** Awal tiap golongan mufashshal: Qaf, An-Naba', dan Ad-Dhuha. */
const LONG_FROM = 50;
const MEDIUM_FROM = 78;
const SHORT_FROM = 93;

function lengthOf(surah: number): Length {
  if (surah >= SHORT_FROM) return 'pendek';
  if (surah >= MEDIUM_FROM) return 'sedang';
  return surah >= LONG_FROM ? 'panjang' : 'sebagian';
}

/**
 * Kelompok pilihan yang dicoba berurutan sampai cukup untuk dua rakaat. Dua
 * rakaat pertama Dzuhur termasuk yang dipanjangkan, Ashar lebih ringan.
 */
const PREFERENCE: Record<Prayer, readonly (readonly Length[])[]> = {
  subuh: [['panjang', 'sebagian'], ['sedang'], ['pendek']],
  dzuhur: [['sedang', 'panjang', 'sebagian'], ['pendek']],
  ashar: [['sedang'], ['pendek'], ['panjang', 'sebagian']],
  maghrib: [['pendek'], ['sedang'], ['panjang', 'sebagian']],
  isya: [['sedang'], ['pendek'], ['panjang', 'sebagian']],
};

const FATIHAH = 1;
const FRIDAY = 5;
/** Subuh hari Jumat: As-Sajdah lalu Al-Insan (HR. Al-Bukhari no. 891, Muslim no. 879). */
const FRIDAY_DAWN = [32, 76] as const;

export const wholeSurah = (surah: number): Passage => ({
  from: { surah, ayah: 1 },
  to: { surah, ayah: getSurah(surah).ayahCount },
});

/** Surah panjang dibagi per halaman mushaf, supaya sekali baca tidak memberatkan. */
function portionsOf(surah: number): Passage[] {
  const { from, to } = wholeSurah(surah);
  const portions: Passage[] = [];
  for (let page = pageOf(from); page <= pageOf(to); page++) {
    const range = pageRange(page);
    portions.push({
      from: range.from.surah < surah ? from : range.from,
      to: range.to.surah > surah ? to : range.to,
    });
  }
  return portions;
}

type Pools = Readonly<Record<Length, readonly Passage[]>>;

function buildPools(surahs: readonly number[]): Pools {
  const pools: Record<Length, Passage[]> = { panjang: [], sedang: [], pendek: [], sebagian: [] };
  for (const surah of surahs) {
    if (surah === FATIHAH) continue;
    const length = lengthOf(surah);
    pools[length].push(...(length === 'sebagian' ? portionsOf(surah) : [wholeSurah(surah)]));
  }
  return pools;
}

/** Pilihan untuk satu shalat, beserta tanda pengenal agar shalat lain bisa bergantian. */
function poolFor(prayer: Prayer, pools: Pools): { key: string; passages: readonly Passage[] } {
  const passages: Passage[] = [];
  const used: Length[] = [];
  for (const group of PREFERENCE[prayer]) {
    if (passages.length >= 2) break;
    for (const length of group) {
      if (pools[length].length === 0) continue;
      passages.push(...pools[length]);
      used.push(length);
    }
  }
  passages.sort((a, b) => toIndex(a.from) - toIndex(b.from));
  return { key: [...used].sort().join('+'), passages };
}

/** Pasangan ke-`turn`. Semua pilihan mendapat giliran sebelum berulang. */
function pairAt(passages: readonly Passage[], turn: number): readonly [Passage, Passage] {
  if (passages.length === 1) return [passages[0], passages[0]];
  const pairs = Math.ceil(passages.length / 2);
  // Jumlah ganjil: pasangan terakhir memakai ulang satu bacaan sebelumnya.
  const start = Math.min((((turn % pairs) + pairs) % pairs) * 2, passages.length - 2);
  return [passages[start], passages[start + 1]];
}

/** 0 = Ahad. Hari epoch 0 (1 Januari 1970) adalah Kamis. */
const weekday = (epochDay: number): number => (((epochDay + 4) % 7) + 7) % 7;

/** Bacaan untuk lima waktu pada satu hari. Kosong bila belum ada hafalan selain Al-Fatihah. */
export function readingsOn(
  surahs: readonly number[],
  epochDay: number,
  swaps: Swaps = {},
): readonly PrayerReading[] {
  const pools = buildPools(surahs);
  const choices = PRAYERS.map((prayer) => ({ prayer, ...poolFor(prayer, pools) }));
  if (choices[0].passages.length === 0) return [];

  return choices.map(({ prayer, key, passages }) => {
    const swapped = swaps[prayer] ?? 0;
    const fridayDawn =
      prayer === 'subuh' &&
      swapped === 0 &&
      weekday(epochDay) === FRIDAY &&
      FRIDAY_DAWN.every((surah) => surahs.includes(surah));
    if (fridayDawn) {
      const [first, second] = FRIDAY_DAWN;
      return { prayer, rakaat: [wholeSurah(first), wholeSurah(second)], sunnah: true };
    }
    // Shalat yang berbagi pilihan mengambil giliran berbeda pada hari yang sama.
    const sharing = choices.filter((choice) => choice.key === key);
    const slot = sharing.findIndex((choice) => choice.prayer === prayer);
    const turn = epochDay * sharing.length + slot + swapped * sharing.length;
    return { prayer, rakaat: pairAt(passages, turn), sunnah: false };
  });
}

/** Berapa bacaan yang mungkin untuk satu shalat; satu berarti tidak ada gantinya. */
export function hasAlternatives(surahs: readonly number[], prayer: Prayer): boolean {
  return poolFor(prayer, buildPools(surahs)).passages.length > 2;
}

export function formatPassage({ from, to }: Passage): string {
  const { name, ayahCount } = getSurah(from.surah);
  if (from.ayah === 1 && to.ayah === ayahCount) return name;
  return from.ayah === to.ayah ? `${name} ayat ${from.ayah}` : `${name} ayat ${from.ayah}\u2013${to.ayah}`;
}

/** Kalimat untuk pengingat: "Al-Fajr, lalu Al-Balad". */
export const formatReading = ({ rakaat: [first, second] }: PrayerReading): string =>
  first === second
    ? `${formatPassage(first)} di kedua rakaat`
    : `rakaat 1 ${formatPassage(first)}, rakaat 2 ${formatPassage(second)}`;
