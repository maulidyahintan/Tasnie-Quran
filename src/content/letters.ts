import type { MakhrajId } from './makhraj';
import { ex, type Example } from './types';

export interface Letter {
  readonly id: string;
  readonly glyph: string;
  readonly name: string;
  readonly makhraj: MakhrajId;
  /** Kesalahan yang sering terjadi pada lidah Indonesia. */
  readonly tip: string;
  readonly example: Example;
}

export const LETTERS: readonly Letter[] = [
  {
    id: 'hamzah',
    glyph: 'ء',
    name: 'Hamzah',
    makhraj: 'aqsal-halq',
    example: ex(112, 1, 'أحد'),
    tip: 'Bunyinya tegas dan terputus dari pangkal tenggorokan. Jangan diganti dengan bunyi "k" saat sukun. Dalam urutan hijaiyah biasa ditulis sebagai alif (ا); alif sendiri hanya berfungsi memanjangkan.',
  },
  {
    id: 'ba',
    glyph: 'ب',
    name: 'Ba',
    makhraj: 'syafatain',
    example: ex(113, 1, 'برب'),
    tip: 'Rapatkan kedua bibir. Saat sukun dipantulkan (qalqalah).',
  },
  {
    id: 'ta',
    glyph: 'ت',
    name: 'Ta',
    makhraj: 'nith',
    example: ex(111, 1, 'تبت'),
    tip: 'Tipis dan ada sedikit napas yang keluar, terutama saat sukun. Jangan menebal menjadi tha.',
  },
  {
    id: 'tsa',
    glyph: 'ث',
    name: 'Tsa',
    makhraj: 'litsah',
    example: ex(102, 4, 'ثم'),
    tip: 'Ujung lidah menyentuh ujung gigi seri atas dan sedikit terlihat. Jangan dibaca "s".',
  },
  {
    id: 'jim',
    glyph: 'ج',
    name: 'Jim',
    makhraj: 'syajr',
    example: ex(110, 1, 'جاء'),
    tip: 'Tengah lidah menempel rapat ke langit-langit sehingga suara tertahan. Saat sukun dipantulkan.',
  },
  {
    id: 'ha-besar',
    glyph: 'ح',
    name: 'Ha (ح)',
    makhraj: 'wasathal-halq',
    example: ex(113, 5, 'حاسد'),
    tip: 'Bersih dan berdesir dari tengah tenggorokan, tanpa bunyi serak. Bedakan dengan ه yang lebih dalam dan خ yang lebih serak.',
  },
  {
    id: 'kha',
    glyph: 'خ',
    name: 'Kha',
    makhraj: 'adnal-halq',
    example: ex(113, 2, 'خلق'),
    tip: 'Tebal dan berdesir di tenggorokan atas. Jangan diganti "k" atau "h".',
  },
  {
    id: 'dal',
    glyph: 'د',
    name: 'Dal',
    makhraj: 'nith',
    example: ex(110, 2, 'دين'),
    tip: 'Tipis, suara tertahan. Saat sukun dipantulkan. Jangan menebal menjadi dhad.',
  },
  {
    id: 'dzal',
    glyph: 'ذ',
    name: 'Dzal',
    makhraj: 'litsah',
    example: ex(111, 3, 'ذات'),
    tip: 'Ujung lidah menyentuh ujung gigi seri atas. Jangan dibaca "z" atau "d".',
  },
  {
    id: 'ra',
    glyph: 'ر',
    name: 'Ra',
    makhraj: 'ra',
    example: ex(1, 2, 'رب'),
    tip: 'Ujung lidah bergetar ringan. Tahan getarannya agar tidak berulang-ulang, terutama saat bertasydid.',
  },
  {
    id: 'zai',
    glyph: 'ز',
    name: 'Zai',
    makhraj: 'asal',
    example: ex(102, 2, 'زرتم'),
    tip: 'Ada desis (shafir) dan pita suara bergetar. Jangan dibaca "j".',
  },
  {
    id: 'sin',
    glyph: 'س',
    name: 'Sin',
    makhraj: 'asal',
    example: ex(111, 3, 'سيصلى'),
    tip: 'Desis tipis dengan bibir agak tersenyum. Jangan menebal menjadi shad.',
  },
  {
    id: 'syin',
    glyph: 'ش',
    name: 'Syin',
    makhraj: 'syajr',
    example: ex(113, 2, 'شر'),
    tip: 'Angin menyebar di dalam mulut (tafasysyi). Jangan dibaca "s".',
  },
  {
    id: 'shad',
    glyph: 'ص',
    name: 'Shad',
    makhraj: 'asal',
    example: ex(1, 7, 'صراط'),
    tip: 'Desis yang tebal: pangkal lidah naik ke langit-langit. Jangan memonyongkan bibir untuk menebalkannya.',
  },
  {
    id: 'dhad',
    glyph: 'ض',
    name: 'Dhad',
    makhraj: 'hafah',
    example: ex(100, 1, 'ضبحا'),
    tip: 'Dari sisi lidah yang menekan gigi geraham atas. Bukan "d" yang ditebalkan dan bukan zha. Huruf ini perlu dilatih langsung dengan guru.',
  },
  {
    id: 'tha',
    glyph: 'ط',
    name: 'Tha',
    makhraj: 'nith',
    example: ex(107, 3, 'طعام'),
    tip: 'Paling kuat dan tebal, tanpa hembusan napas. Saat sukun dipantulkan.',
  },
  {
    id: 'zha',
    glyph: 'ظ',
    name: 'Zha',
    makhraj: 'litsah',
    example: ex(94, 3, 'ظهرك'),
    tip: 'Seperti dzal yang tebal: ujung lidah tetap di ujung gigi seri atas. Jangan dibaca "z" tebal.',
  },
  {
    id: 'ain',
    glyph: 'ع',
    name: "'Ain",
    makhraj: 'wasathal-halq',
    example: ex(1, 7, 'عليهم'),
    tip: 'Dari tengah tenggorokan. Jangan diganti hamzah, dan jangan terdengar sengau seperti "ng".',
  },
  {
    id: 'ghain',
    glyph: 'غ',
    name: 'Ghain',
    makhraj: 'adnal-halq',
    example: ex(113, 3, 'غاسق'),
    tip: 'Tebal, dari tenggorokan atas, pita suara bergetar. Jangan dibaca "g".',
  },
  {
    id: 'fa',
    glyph: 'ف',
    name: 'Fa',
    makhraj: 'fa',
    example: ex(113, 4, 'في'),
    tip: 'Bibir bawah bagian dalam bertemu ujung gigi seri atas. Jangan dibaca "p".',
  },
  {
    id: 'qaf',
    glyph: 'ق',
    name: 'Qaf',
    makhraj: 'qaf',
    example: ex(112, 1, 'قل'),
    tip: 'Tebal, dari pangkal lidah paling dalam. Saat sukun dipantulkan. Jangan dibaca "k".',
  },
  {
    id: 'kaf',
    glyph: 'ك',
    name: 'Kaf',
    makhraj: 'kaf',
    example: ex(112, 4, 'كفوا'),
    tip: 'Tipis, sedikit lebih ke depan dari qaf, dengan sedikit napas.',
  },
  {
    id: 'lam',
    glyph: 'ل',
    name: 'Lam',
    makhraj: 'lam',
    example: ex(112, 3, 'لم'),
    tip: 'Tipis, kecuali pada lafaz Allah setelah fathah atau dhammah.',
  },
  {
    id: 'mim',
    glyph: 'م',
    name: 'Mim',
    makhraj: 'syafatain',
    example: ex(1, 4, 'مالك'),
    tip: 'Rapatkan kedua bibir. Bila bertasydid, dengungkan dua harakat.',
  },
  {
    id: 'nun',
    glyph: 'ن',
    name: 'Nun',
    makhraj: 'nun',
    example: ex(1, 5, 'نعبد'),
    tip: 'Ujung lidah di gusi gigi seri atas. Bila bertasydid, dengungkan dua harakat.',
  },
  {
    id: 'waw',
    glyph: 'و',
    name: 'Wau',
    makhraj: 'syafatain',
    example: ex(112, 3, 'ولم'),
    tip: 'Kedua bibir dimonyongkan tanpa menempel. Jangan dibaca "v".',
  },
  {
    id: 'ha',
    glyph: 'ه',
    name: 'Ha (ه)',
    makhraj: 'aqsal-halq',
    example: ex(112, 1, 'هو'),
    tip: 'Dari pangkal tenggorokan, ringan dan berhembus. Tetap harus terdengar jelas di akhir kata.',
  },
  {
    id: 'ya',
    glyph: 'ي',
    name: 'Ya',
    makhraj: 'syajr',
    example: ex(1, 4, 'يوم'),
    tip: 'Tengah lidah mendekati langit-langit tanpa menempel rapat.',
  },
];

export function getLetter(id: string): Letter {
  const letter = LETTERS.find((item) => item.id === id);
  if (!letter) throw new RangeError(`Huruf ${id} tidak ada`);
  return letter;
}
