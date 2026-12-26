/**
 * Tujuh belas makhraj menurut Imam Ibnul Jazari dalam Al-Muqaddimah
 * al-Jazariyyah, dikelompokkan dalam lima tempat umum.
 */
export type RegionId = 'jauf' | 'halq' | 'lisan' | 'syafatain' | 'khaisyum';

export type MakhrajId =
  | 'jauf'
  | 'aqsal-halq'
  | 'wasathal-halq'
  | 'adnal-halq'
  | 'qaf'
  | 'kaf'
  | 'syajr'
  | 'hafah'
  | 'lam'
  | 'nun'
  | 'ra'
  | 'nith'
  | 'asal'
  | 'litsah'
  | 'fa'
  | 'syafatain'
  | 'khaisyum';

export interface Region {
  readonly id: RegionId;
  readonly name: string;
  readonly meaning: string;
}

export interface Makhraj {
  readonly id: MakhrajId;
  readonly region: RegionId;
  readonly title: string;
  readonly letters: string;
  readonly text: string;
}

export const REGIONS: readonly Region[] = [
  { id: 'jauf', name: 'Al-Jauf', meaning: 'Rongga mulut dan tenggorokan' },
  { id: 'halq', name: 'Al-Halq', meaning: 'Tenggorokan' },
  { id: 'lisan', name: 'Al-Lisan', meaning: 'Lidah' },
  { id: 'syafatain', name: 'Asy-Syafatain', meaning: 'Dua bibir' },
  { id: 'khaisyum', name: 'Al-Khaisyum', meaning: 'Rongga hidung' },
];

export const MAKHRAJ: readonly Makhraj[] = [
  {
    id: 'jauf',
    region: 'jauf',
    title: 'Rongga mulut dan tenggorokan',
    letters: 'ا و ي',
    text: 'Tempat keluar tiga huruf mad: alif setelah fathah, wau sukun setelah dhammah, dan ya sukun setelah kasrah. Suaranya mengalir tanpa bertumpu pada satu titik.',
  },
  {
    id: 'aqsal-halq',
    region: 'halq',
    title: 'Pangkal tenggorokan',
    letters: 'ء ه',
    text: 'Bagian tenggorokan yang paling jauh dari mulut, dekat dada.',
  },
  {
    id: 'wasathal-halq',
    region: 'halq',
    title: 'Tengah tenggorokan',
    letters: 'ع ح',
    text: 'Bagian tengah tenggorokan.',
  },
  {
    id: 'adnal-halq',
    region: 'halq',
    title: 'Ujung tenggorokan',
    letters: 'غ خ',
    text: 'Bagian tenggorokan yang paling dekat dengan mulut.',
  },
  {
    id: 'qaf',
    region: 'lisan',
    title: 'Pangkal lidah paling dalam',
    letters: 'ق',
    text: 'Pangkal lidah bertemu langit-langit lunak di atasnya.',
  },
  {
    id: 'kaf',
    region: 'lisan',
    title: 'Pangkal lidah, sedikit ke depan',
    letters: 'ك',
    text: 'Pangkal lidah di bawah makhraj qaf, bertemu langit-langit di atasnya.',
  },
  {
    id: 'syajr',
    region: 'lisan',
    title: 'Tengah lidah',
    letters: 'ج ش ي',
    text: 'Tengah lidah bertemu langit-langit keras di atasnya. Ya di sini adalah ya yang bukan huruf mad.',
  },
  {
    id: 'hafah',
    region: 'lisan',
    title: 'Sisi lidah dan gigi geraham',
    letters: 'ض',
    text: 'Salah satu atau kedua sisi lidah bertemu gigi geraham atas. Sisi kiri lebih mudah bagi kebanyakan orang.',
  },
  {
    id: 'lam',
    region: 'lisan',
    title: 'Tepi depan lidah',
    letters: 'ل',
    text: 'Tepi lidah setelah makhraj dhad sampai ujungnya, bertemu gusi gigi atas bagian depan.',
  },
  {
    id: 'nun',
    region: 'lisan',
    title: 'Ujung lidah, di bawah makhraj lam',
    letters: 'ن',
    text: 'Ujung lidah bertemu gusi dua gigi seri atas. Ini nun yang dibaca jelas (izhar).',
  },
  {
    id: 'ra',
    region: 'lisan',
    title: 'Ujung lidah dekat punggungnya',
    letters: 'ر',
    text: 'Dekat makhraj nun, tetapi sedikit masuk ke punggung ujung lidah.',
  },
  {
    id: 'nith',
    region: 'lisan',
    title: 'Ujung lidah dan pangkal gigi seri atas',
    letters: 'ط د ت',
    text: 'Punggung ujung lidah bertemu pangkal dua gigi seri atas.',
  },
  {
    id: 'asal',
    region: 'lisan',
    title: 'Ujung lidah di atas gigi seri bawah',
    letters: 'ص ز س',
    text: 'Ujung lidah berada di atas gigi seri bawah, dengan celah kecil tempat suara lewat sehingga terdengar desis.',
  },
  {
    id: 'litsah',
    region: 'lisan',
    title: 'Ujung lidah dan ujung gigi seri atas',
    letters: 'ظ ذ ث',
    text: 'Punggung ujung lidah bertemu ujung dua gigi seri atas.',
  },
  {
    id: 'fa',
    region: 'syafatain',
    title: 'Bibir bawah dan gigi seri atas',
    letters: 'ف',
    text: 'Bagian dalam bibir bawah bertemu ujung dua gigi seri atas.',
  },
  {
    id: 'syafatain',
    region: 'syafatain',
    title: 'Di antara dua bibir',
    letters: 'ب م و',
    text: 'Ba dan mim dengan bibir merapat, wau (yang bukan huruf mad) dengan bibir dibulatkan tanpa menempel.',
  },
  {
    id: 'khaisyum',
    region: 'khaisyum',
    title: 'Rongga hidung',
    letters: 'ن م',
    text: 'Tempat keluar ghunnah (dengung), yaitu sifat yang menyertai nun dan mim. Coba tutup hidung: dengungnya akan hilang.',
  },
];

export function getMakhraj(id: MakhrajId): Makhraj {
  return MAKHRAJ.find((item) => item.id === id)!;
}
