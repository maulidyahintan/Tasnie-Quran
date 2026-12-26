import type { SkyPhase } from '../domain/prayer/times';
import type { TajweedGroup } from '../domain/quran/tajweed';

/**
 * Warna diambil dari langit Tasnie Journey: malam, fajar, siang, dan senja,
 * dengan emas bintang sebagai aksen. `nila` adalah warna utama (biru malam pada
 * tema terang, emas bintang pada tema gelap).
 */
export interface Palette {
  readonly dark: boolean;
  readonly paper: string;
  readonly surface: string;
  readonly mushaf: string;
  readonly ink: string;
  readonly muted: string;
  readonly line: string;
  readonly nila: string;
  readonly onNila: string;
  readonly nilaSoft: string;
  readonly kunyit: string;
  readonly kunyitSoft: string;
  readonly secang: string;
  readonly secangSoft: string;
  readonly daun: string;
  readonly daunSoft: string;
  readonly scrim: string;
  readonly shadow: string;
  /** Tingkat kekuatan hafalan 0-4 pada peta halaman. */
  readonly strength: readonly [string, string, string, string, string];
  readonly tajweed: Readonly<Record<TajweedGroup, string>>;
}

/** Gradasi langit dari atas ke cakrawala. Tulisan hanya diletakkan di tiga warna pertama. */
export const SKIES: Readonly<Record<SkyPhase, readonly [string, string, string, string]>> = {
  malam: ['#1B223F', '#28284A', '#352F53', '#665568'],
  fajar: ['#2F2B52', '#4C3C61', '#7A5A6C', '#CD9F87'],
  siang: ['#4C3C61', '#66506F', '#82606E', '#DAAF8C'],
  senja: ['#3C3257', '#5D4660', '#805C6A', '#BB8D7E'],
};

/** Warna di atas langit, sama untuk tema terang dan gelap. */
export const onSky = {
  text: '#F8F2E6',
  soft: '#E9DDD9',
  gold: '#F0CFA0',
  goldInk: '#2A2344',
  veil: 'rgba(248, 242, 230, 0.13)',
  veilLine: 'rgba(248, 242, 230, 0.26)',
} as const;

export const light: Palette = {
  dark: false,
  paper: '#F6F3F8',
  surface: '#FFFFFF',
  mushaf: '#FFFDF8',
  ink: '#241F3C',
  muted: '#665F7B',
  line: '#E4DEEA',
  nila: '#453A72',
  onNila: '#FFFFFF',
  nilaSoft: '#ECE7F4',
  kunyit: '#8D5B10',
  kunyitSoft: '#FAEBCF',
  secang: '#B0303F',
  secangSoft: '#FAE2E3',
  daun: '#22704F',
  daunSoft: '#DDF0E6',
  scrim: 'rgba(27, 24, 48, 0.5)',
  shadow: '#2A2344',
  strength: ['#E2DCEA', '#EFC983', '#B9ACD8', '#7C6CB0', '#453A72'],
  tajweed: {
    silent: '#767089',
    madd2: '#2A6CA8',
    madd246: '#A85700',
    madd45: '#B03274',
    madd6: '#A31621',
    ghunnah: '#1F784A',
    ikhfa: '#0D7A87',
    iqlab: '#7443B8',
    idgham: '#5D6A11',
    qalqalah: '#2A52D1',
  },
};

export const dark: Palette = {
  dark: true,
  paper: '#14152B',
  surface: '#20213F',
  mushaf: '#181932',
  ink: '#F5EFE6',
  muted: '#B5AECB',
  line: '#363660',
  nila: '#EBCB98',
  onNila: '#221D3B',
  nilaSoft: '#34315B',
  kunyit: '#F0BC62',
  kunyitSoft: '#43351F',
  secang: '#F3929C',
  secangSoft: '#4A2636',
  daun: '#82CFA9',
  daunSoft: '#213F3B',
  scrim: 'rgba(6, 6, 18, 0.7)',
  shadow: '#000000',
  strength: ['#2B2C50', '#8F6E33', '#5C5490', '#9C8FCB', '#EBCB98'],
  tajweed: {
    silent: '#9A94B3',
    madd2: '#7DB8EC',
    madd246: '#F0A552',
    madd45: '#F08CBD',
    madd6: '#FF8A8F',
    ghunnah: '#74CF9C',
    ikhfa: '#62CBD7',
    iqlab: '#C3A0F5',
    idgham: '#C4D067',
    qalqalah: '#95AEFF',
  },
};

/** Hitam pekat untuk layar AMOLED: lebih hemat baterai dan nyaman di kamar gelap. */
export const black: Palette = {
  ...dark,
  paper: '#000000',
  surface: '#141426',
  mushaf: '#000000',
  line: '#2B2B48',
};
