/**
 * Qori dari EveryAyah.com. Rekaman per ayat, gratis diputar.
 * `folder` sama persis dengan nama direktori di https://everyayah.com/data/
 */
export interface Reciter {
  readonly id: string;
  readonly name: string;
  readonly style: string;
  readonly folder: string;
}

export const RECITERS: readonly Reciter[] = [
  {
    id: 'alafasy',
    name: 'Mishary Rasyid Al-Afasy',
    style: 'Murattal, tempo sedang',
    folder: 'Alafasy_128kbps',
  },
  {
    id: 'husary-muallim',
    name: "Mahmud Khalil Al-Husary (Mu'allim)",
    style: 'Perlahan, cocok untuk ditirukan',
    folder: 'Husary_Muallim_128kbps',
  },
  {
    id: 'husary',
    name: 'Mahmud Khalil Al-Husary',
    style: 'Murattal, tajwid sangat jelas',
    folder: 'Husary_128kbps',
  },
  {
    id: 'suwaid',
    name: 'Ayman Rusydi Suwaid',
    style: 'Pakar tajwid, untuk tahsin',
    folder: 'Ayman_Sowaid_64kbps',
  },
  {
    id: 'minshawi',
    name: 'Muhammad Siddiq Al-Minshawi',
    style: 'Murattal, tenang',
    folder: 'Minshawy_Murattal_128kbps',
  },
  {
    id: 'abdulbasit',
    name: 'Abdul Basit Abdus Samad',
    style: 'Murattal klasik',
    folder: 'Abdul_Basit_Murattal_192kbps',
  },
  {
    id: 'sudais',
    name: 'Abdurrahman As-Sudais',
    style: 'Imam Masjidil Haram',
    folder: 'Abdurrahmaan_As-Sudais_192kbps',
  },
  { id: 'shuraim', name: 'Saud Asy-Syuraim', style: 'Tempo cepat', folder: 'Saood_ash-Shuraym_128kbps' },
  { id: 'muaiqly', name: "Maher Al-Mu'aiqly", style: 'Imam Masjidil Haram', folder: 'MaherAlMuaiqly128kbps' },
  { id: 'ghamdi', name: 'Saad Al-Ghamdi', style: 'Murattal, hemat kuota', folder: 'Ghamadi_40kbps' },
  {
    id: 'syatiri',
    name: 'Abu Bakr Asy-Syatiri',
    style: 'Murattal, lembut',
    folder: 'Abu_Bakr_Ash-Shaatree_128kbps',
  },
  { id: 'hudzaifi', name: 'Ali Al-Hudzaifi', style: 'Imam Masjid Nabawi', folder: 'Hudhaify_128kbps' },
  { id: 'ayyub', name: 'Muhammad Ayyub', style: 'Imam Masjid Nabawi', folder: 'Muhammad_Ayyoub_128kbps' },
  {
    id: 'dosari',
    name: 'Yasser Ad-Dosari',
    style: 'Imam Masjidil Haram',
    folder: 'Yasser_Ad-Dussary_128kbps',
  },
];

export const DEFAULT_RECITER_ID = 'alafasy';

export const getReciter = (id: string): Reciter =>
  RECITERS.find((reciter) => reciter.id === id) ?? RECITERS[0];
