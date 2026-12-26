export interface SunnahReading {
  readonly title: string;
  /** Urut rakaat. */
  readonly surahs: readonly number[];
  readonly source: string;
}

/** Bacaan tertentu yang diriwayatkan dari Nabi untuk shalat tertentu. */
export const SUNNAH_READINGS: readonly SunnahReading[] = [
  { title: 'Sunnah sebelum Subuh', surahs: [109, 112], source: 'HR. Muslim no. 726' },
  { title: 'Sunnah setelah Maghrib', surahs: [109, 112], source: "HR. An-Nasa'i no. 992, hasan" },
  { title: 'Witir tiga rakaat', surahs: [87, 109, 112], source: "HR. An-Nasa'i no. 1700, shahih" },
  { title: 'Subuh hari Jumat', surahs: [32, 76], source: 'HR. Al-Bukhari no. 891' },
];
