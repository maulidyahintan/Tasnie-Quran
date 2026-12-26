import table from '../../data/hijri.json';

const MONTHS = [
  'Muharram',
  'Safar',
  'Rabiulawal',
  'Rabiulakhir',
  'Jumadilawal',
  'Jumadilakhir',
  'Rajab',
  'Syakban',
  'Ramadan',
  'Syawal',
  'Zulkaidah',
  'Zulhijah',
] as const;

export interface HijriDate {
  readonly day: number;
  /** 1-12 */
  readonly month: number;
  readonly year: number;
}

/**
 * Tanggal Hijriah dari tabel kriteria MABIMS (scripts/build-hijri-data.mjs).
 * `epochDay` adalah jumlah hari sejak 1 Januari 1970, `shift` koreksi pengguna
 * bila sidang isbat menetapkan tanggal yang berbeda.
 */
export function toHijri(epochDay: number, shift = 0): HijriDate | null {
  const target = epochDay + shift;
  const { firstYear, starts } = table;
  if (target < starts[0] || target >= starts[starts.length - 1]) return null;
  let month = 0;
  while (starts[month + 1] <= target) month++;
  return {
    day: target - starts[month] + 1,
    month: (month % 12) + 1,
    year: firstYear + Math.floor(month / 12),
  };
}

export const formatHijri = ({ day, month, year }: HijriDate): string =>
  `${day} ${MONTHS[month - 1]} ${year} H`;
