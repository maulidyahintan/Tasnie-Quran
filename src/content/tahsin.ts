import { ex, type Example } from './types';

/**
 * Jalur belajar membaca dari nol. Latihan suku kata dibentuk dari huruf dan
 * harakat, sedangkan latihan kata seluruhnya diambil dari Al-Qur'an.
 */
export interface TahsinStep {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly text: string;
  /** Harakat yang dilatih pada setiap huruf. */
  readonly drill?: readonly string[];
  /** Pasangan huruf yang sering tertukar. */
  readonly contrast?: readonly string[];
  readonly words: readonly Example[];
  readonly tips: readonly string[];
}

const FATHAH = '\u064E';
const DHAMMAH = '\u064F';
const KASRAH = '\u0650';
const TANWIN = ['\u064B', '\u064D', '\u064C'];

export const TAHSIN_STEPS: readonly TahsinStep[] = [
  {
    id: 'harakat',
    title: 'Fathah, kasrah, dhammah',
    summary: 'Tiga bunyi pendek',
    text: 'Fathah di atas huruf berbunyi "a", kasrah di bawah huruf berbunyi "i", dan dhammah berbunyi "u". Ketiganya dibaca pendek, satu harakat.',
    drill: [FATHAH, KASRAH, DHAMMAH],
    words: [ex(113, 2, 'خلق'), ex(104, 2, 'جمع'), ex(113, 5, 'حسد')],
    tips: [
      'Buka mulut penuh saat fathah; jangan miring menjadi "e".',
      'Tarik bibir seperti tersenyum saat kasrah.',
      'Majukan bibir saat dhammah; jangan menjadi "o".',
    ],
  },
  {
    id: 'tanwin',
    title: 'Tanwin',
    summary: 'Bunyi an, in, un',
    text: 'Harakat ganda menambah bunyi nun sukun di akhir kata: "an", "in", "un". Nun itu dibaca tetapi tidak ditulis.',
    drill: TANWIN,
    words: [ex(112, 1, 'أحد'), ex(104, 1, 'همزة'), ex(110, 2, 'أفواجا')],
    tips: ['Cara membaca tanwin berubah mengikuti huruf sesudahnya. Lihat pelajaran nun sukun dan tanwin.'],
  },
  {
    id: 'sukun',
    title: 'Sukun',
    summary: 'Huruf mati',
    text: 'Huruf bersukun tidak punya bunyi vokal. Tahan sebentar di makhrajnya, jangan diberi tambahan bunyi "e".',
    contrast: ['أَهْ أَحْ', 'أَءْ أَعْ', 'أَكْ أَقْ', 'أَسْ أَصْ', 'أَتْ أَطْ'],
    words: [ex(112, 3, 'لم يلد'), ex(1, 2, 'الحمد'), ex(108, 2, 'وانحر')],
    tips: [
      'Lima huruf ق ط ب ج د dipantulkan saat sukun.',
      'Huruf hams seperti ك dan ت tetap mengeluarkan sedikit napas saat sukun.',
    ],
  },
  {
    id: 'tasydid',
    title: 'Tasydid',
    summary: 'Huruf ganda',
    text: 'Huruf bertasydid berarti dua huruf: yang pertama sukun, yang kedua berharakat. Tekan sebentar sebelum lanjut.',
    words: [ex(1, 5, 'إياك'), ex(111, 1, 'تبت'), ex(102, 4, 'ثم')],
    tips: [
      'Meninggalkan tasydid dapat mengubah makna.',
      'Nun dan mim bertasydid wajib didengungkan dua harakat.',
    ],
  },
  {
    id: 'mad',
    title: 'Panjang dan pendek',
    summary: 'Huruf mad dasar',
    text: 'Alif setelah fathah, wau sukun setelah dhammah, dan ya sukun setelah kasrah dibaca panjang dua harakat. Alif kecil, wau kecil, dan ya kecil pada mushaf juga dibaca panjang.',
    words: [ex(1, 4, 'مالك'), ex(1, 3, 'الرحمن'), ex(109, 2, 'تعبدون'), ex(112, 4, 'له')],
    tips: [
      'Yang pendek jangan dipanjangkan dan yang panjang jangan dipendekkan.',
      'Tanda gelombang di atas huruf berarti lebih panjang dari dua harakat.',
    ],
  },
  {
    id: 'alif-lam',
    title: 'Alif lam dan hamzah washal',
    summary: 'Kapan lam dibaca',
    text: 'Alif dengan kepala shad kecil (ٱ) adalah hamzah washal: dibaca bila memulai dari kata itu, dan dilewati bila disambung. Lam sesudahnya dibaca jelas pada huruf qamariyah dan dileburkan pada huruf syamsiyah.',
    words: [ex(1, 2, 'الحمد'), ex(1, 6, 'اهدنا الصراط المستقيم'), ex(114, 1, 'برب الناس')],
    tips: ['Lihat huruf sesudah lam: bila bertasydid, lam tidak dibaca.'],
  },
  {
    id: 'mirip',
    title: 'Huruf yang mirip bunyinya',
    summary: 'Latihan membedakan',
    text: 'Bandingkan tiap pasangan perlahan. Dengarkan qori, tirukan, lalu mintalah guru menilai.',
    contrast: ['حَ هَ خَ', 'ءَ عَ', 'سَ صَ ثَ', 'ذَ زَ ظَ', 'دَ ضَ', 'تَ طَ', 'كَ قَ'],
    words: [ex(1, 2, 'الحمد'), ex(1, 2, 'العالمين'), ex(1, 7, 'الضالين'), ex(1, 7, 'الذين')],
    tips: [
      'Rekam suara sendiri lalu bandingkan dengan qori.',
      'Aplikasi mengenali kata, bukan ketepatan makhraj. Untuk itu tetap perlu guru.',
    ],
  },
];

export interface FatihahNote {
  readonly ayah: number;
  readonly find: string;
  readonly text: string;
}

/** Kesalahan yang sering terjadi pada Al-Fatihah, yang dibaca di setiap rakaat. */
export const FATIHAH_NOTES: readonly FatihahNote[] = [
  { ayah: 1, find: 'بسم', text: 'Sin sukun dibaca bersih, tanpa tambahan bunyi "bisemi".' },
  { ayah: 2, find: 'الحمد', text: 'Ha dari tengah tenggorokan (ح), bukan ه. Dal dibaca dhammah pendek.' },
  { ayah: 2, find: 'رب', text: 'Ba bertasydid; tekan sebelum lanjut.' },
  { ayah: 2, find: 'العالمين', text: "'Ain dari tengah tenggorokan, jangan diganti hamzah." },
  { ayah: 4, find: 'مالك', text: 'Mim dibaca panjang dua harakat pada riwayat Hafs.' },
  { ayah: 4, find: 'الدين', text: 'Dal bertasydid karena alif lam syamsiyah.' },
  { ayah: 5, find: 'إياك', text: 'Ya wajib bertasydid. Membacanya tanpa tasydid mengubah makna.' },
  {
    ayah: 5,
    find: 'نعبد',
    text: "'Ain sukun harus jelas, dan dal dibaca dhammah pendek, tidak dipanjangkan.",
  },
  {
    ayah: 6,
    find: 'الصراط',
    text: 'Shad tebal dan bertasydid, ra tebal, tha tebal. Jangan dibaca "sirat" yang tipis.',
  },
  {
    ayah: 6,
    find: 'المستقيم',
    text: 'Qaf dari pangkal lidah, jangan diganti kaf. Ta di depannya tetap tipis.',
  },
  { ayah: 7, find: 'الذين', text: 'Dzal dengan ujung lidah di ujung gigi atas, bukan "z".' },
  {
    ayah: 7,
    find: 'أنعمت',
    text: 'Nun dibaca jelas (izhar). Ta berharakat fathah yang berarti "Engkau"; bila dibaca dhammah artinya berubah menjadi "aku".',
  },
  {
    ayah: 7,
    find: 'المغضوب',
    text: 'Ghain sukun jangan dipantulkan, dan dhad jangan menjadi "d" atau "zh".',
  },
  {
    ayah: 7,
    find: 'الضالين',
    text: 'Dhad bertasydid, lalu dipanjangkan 6 harakat (mad lazim), dan lam bertasydid.',
  },
];

export const getTahsinStep = (id: string): TahsinStep | undefined =>
  TAHSIN_STEPS.find((step) => step.id === id);
