import { LETTERS } from './letters';

/**
 * Sifat huruf menurut Al-Muqaddimah al-Jazariyyah: lima pasang yang berlawanan
 * dan tujuh sifat tanpa lawan. Kelompok huruf diturunkan dari untaian hafalan
 * dalam matan, sehingga sifat setiap huruf dihitung, bukan ditulis satu-satu.
 */
export type SifatId =
  | 'hams'
  | 'jahr'
  | 'syiddah'
  | 'tawassuth'
  | 'rakhawah'
  | 'istila'
  | 'istifal'
  | 'ithbaq'
  | 'infitah'
  | 'idzlaq'
  | 'ishmat'
  | 'shafir'
  | 'qalqalah'
  | 'lin'
  | 'inhiraf'
  | 'takrir'
  | 'tafasysyi'
  | 'istithalah';

export interface Sifat {
  readonly id: SifatId;
  readonly name: string;
  readonly meaning: string;
  readonly text: string;
  /** Untaian hafalan dari matan, bila ada. */
  readonly mnemonic?: string;
  /** Sifat yang berlaku untuk semua huruf selain pasangannya. */
  readonly restOf?: readonly SifatId[];
  readonly letters?: string;
}

export const PAIRS: readonly (readonly SifatId[])[] = [
  ['hams', 'jahr'],
  ['syiddah', 'tawassuth', 'rakhawah'],
  ['istila', 'istifal'],
  ['ithbaq', 'infitah'],
  ['idzlaq', 'ishmat'],
];

export const UNPAIRED: readonly SifatId[] = [
  'shafir',
  'qalqalah',
  'lin',
  'inhiraf',
  'takrir',
  'tafasysyi',
  'istithalah',
];

const SIFAT: Record<SifatId, Sifat> = {
  hams: {
    id: 'hams',
    name: 'Hams',
    meaning: 'Samar',
    letters: 'فحثهشخصسكت',
    mnemonic: 'فَحَثَّهُ شَخْصٌ سَكَتَ',
    text: 'Napas mengalir saat huruf diucapkan karena tekanannya pada makhraj lemah.',
  },
  jahr: {
    id: 'jahr',
    name: 'Jahr',
    meaning: 'Jelas',
    restOf: ['hams'],
    text: 'Napas tertahan saat huruf diucapkan karena tekanannya pada makhraj kuat.',
  },
  syiddah: {
    id: 'syiddah',
    name: 'Syiddah',
    meaning: 'Kuat',
    letters: 'ءجدقطبكت',
    mnemonic: 'أَجِدْ قَطٍ بَكَتْ',
    text: 'Suara tertahan sempurna. Paling mudah dirasakan saat huruf sukun.',
  },
  tawassuth: {
    id: 'tawassuth',
    name: 'Tawassuth',
    meaning: 'Pertengahan',
    letters: 'لنعمر',
    mnemonic: 'لِنْ عُمَرْ',
    text: 'Di antara syiddah dan rakhawah: suara mengalir sebagian. Sering disebut juga bainiyyah.',
  },
  rakhawah: {
    id: 'rakhawah',
    name: 'Rakhawah',
    meaning: 'Lunak',
    restOf: ['syiddah', 'tawassuth'],
    text: 'Suara mengalir bebas saat huruf diucapkan.',
  },
  istila: {
    id: 'istila',
    name: "Isti'la",
    meaning: 'Terangkat',
    letters: 'خصضغطقظ',
    mnemonic: 'خُصَّ ضَغْطٍ قِظْ',
    text: 'Pangkal lidah naik ke langit-langit, sehingga huruf terdengar tebal.',
  },
  istifal: {
    id: 'istifal',
    name: 'Istifal',
    meaning: 'Turun',
    restOf: ['istila'],
    text: 'Pangkal lidah turun, sehingga huruf terdengar tipis. Lam pada lafaz Allah dan ra punya hukum tersendiri.',
  },
  ithbaq: {
    id: 'ithbaq',
    name: 'Ithbaq',
    meaning: 'Tertutup',
    letters: 'صضطظ',
    text: 'Lidah melekuk menutup ke arah langit-langit. Inilah huruf-huruf yang paling tebal.',
  },
  infitah: {
    id: 'infitah',
    name: 'Infitah',
    meaning: 'Terbuka',
    restOf: ['ithbaq'],
    text: 'Ada celah antara lidah dan langit-langit.',
  },
  idzlaq: {
    id: 'idzlaq',
    name: 'Idzlaq',
    meaning: 'Lancar',
    letters: 'فرمنلب',
    mnemonic: 'فِرَّ مِنْ لُبِّ',
    text: 'Huruf keluar dengan ringan dari ujung lidah atau bibir.',
  },
  ishmat: {
    id: 'ishmat',
    name: 'Ishmat',
    meaning: 'Tertahan',
    restOf: ['idzlaq'],
    text: 'Huruf terasa lebih berat dibanding huruf idzlaq.',
  },
  shafir: {
    id: 'shafir',
    name: 'Shafir',
    meaning: 'Desis',
    letters: 'صزس',
    text: 'Suara tambahan seperti siulan yang keluar di antara gigi.',
  },
  qalqalah: {
    id: 'qalqalah',
    name: 'Qalqalah',
    meaning: 'Pantulan',
    letters: 'قطبجد',
    mnemonic: 'قُطْبُ جَدٍ',
    text: 'Suara memantul saat huruf sukun, tanpa berubah menjadi harakat.',
  },
  lin: {
    id: 'lin',
    name: 'Lin',
    meaning: 'Lembut',
    letters: 'وي',
    text: 'Wau atau ya sukun setelah fathah, diucapkan ringan tanpa beban.',
  },
  inhiraf: {
    id: 'inhiraf',
    name: 'Inhiraf',
    meaning: 'Condong',
    letters: 'لر',
    text: 'Suara condong ke sisi lidah karena jalan lurusnya tertutup.',
  },
  takrir: {
    id: 'takrir',
    name: 'Takrir',
    meaning: 'Bergetar',
    letters: 'ر',
    text: 'Kecenderungan ujung lidah bergetar berulang. Sifat ini dipelajari untuk dihindari berlebihannya, bukan untuk ditambah.',
  },
  tafasysyi: {
    id: 'tafasysyi',
    name: 'Tafasysyi',
    meaning: 'Menyebar',
    letters: 'ش',
    text: 'Angin menyebar di dalam mulut.',
  },
  istithalah: {
    id: 'istithalah',
    name: 'Istithalah',
    meaning: 'Memanjang',
    letters: 'ض',
    text: 'Suara memanjang di sepanjang sisi lidah hingga bertemu makhraj lam.',
  },
};

const ALL_GLYPHS = LETTERS.map((letter) => letter.glyph);

export const getSifat = (id: SifatId): Sifat => SIFAT[id];

export function lettersOf(id: SifatId): string[] {
  const { letters, restOf } = SIFAT[id];
  if (letters) return ALL_GLYPHS.filter((glyph) => letters.includes(glyph));
  const excluded = (restOf ?? []).map((other) => SIFAT[other].letters).join('');
  return ALL_GLYPHS.filter((glyph) => !excluded.includes(glyph));
}

/** Lima sifat berpasangan ditambah sifat tanpa lawan yang dimiliki huruf ini. */
export function sifatOf(glyph: string): Sifat[] {
  const paired = PAIRS.map((pair) => pair.find((id) => lettersOf(id).includes(glyph))!);
  const extra = UNPAIRED.filter((id) => lettersOf(id).includes(glyph));
  return [...paired, ...extra].map(getSifat);
}
