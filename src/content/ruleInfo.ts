import type { TajweedRule } from '../domain/quran/tajweed';

export interface RuleInfo {
  readonly name: string;
  readonly how: string;
  /** Pelajaran di menu Belajar yang menjelaskan hukum ini. */
  readonly lesson: string;
}

/** Penjelasan singkat hukum tajwid untuk dibaca di samping ayat. */
export const RULE_INFO: Record<TajweedRule, RuleInfo> = {
  hamzat_wasl: { name: 'Hamzah washal', how: 'Tidak dibaca saat disambung', lesson: 'lam-tarif' },
  silent: { name: 'Huruf tidak dibaca', how: 'Ditulis tetapi tidak dilafalkan', lesson: 'gharib' },
  lam_shamsiyyah: {
    name: 'Lam syamsiyah',
    how: 'Lam lebur ke huruf sesudahnya, yang dibaca bertasydid',
    lesson: 'lam-tarif',
  },
  madd_2: { name: 'Mad asli', how: 'Panjang 2 harakat', lesson: 'mad' },
  madd_246: {
    name: "Mad 'aridh atau mad lin",
    how: 'Panjang 2, 4, atau 6 harakat bila berhenti di kata itu',
    lesson: 'mad',
  },
  madd_muttasil: {
    name: 'Mad wajib muttashil',
    how: 'Mad bertemu hamzah dalam satu kata, 4 atau 5 harakat',
    lesson: 'mad',
  },
  madd_munfasil: {
    name: 'Mad jaiz munfashil',
    how: 'Mad bertemu hamzah di kata berikutnya, 4 atau 5 harakat',
    lesson: 'mad',
  },
  madd_6: { name: 'Mad lazim', how: 'Panjang 6 harakat', lesson: 'mad' },
  ghunnah: { name: 'Ghunnah', how: 'Nun atau mim bertasydid, dengung 2 harakat', lesson: 'ghunnah' },
  ikhfa: {
    name: 'Ikhfa haqiqi',
    how: 'Nun mati atau tanwin dibaca samar dengan dengung',
    lesson: 'nun-sukun',
  },
  ikhfa_shafawi: {
    name: 'Ikhfa syafawi',
    how: 'Mim mati bertemu ba, dibaca samar dengan dengung',
    lesson: 'mim-sukun',
  },
  iqlab: { name: 'Iqlab', how: 'Nun mati atau tanwin bertemu ba, menjadi mim samar', lesson: 'nun-sukun' },
  idghaam_ghunnah: {
    name: 'Idgham bighunnah',
    how: 'Dileburkan ke huruf sesudahnya dengan dengung',
    lesson: 'nun-sukun',
  },
  idghaam_no_ghunnah: {
    name: 'Idgham bilaghunnah',
    how: 'Dileburkan ke lam atau ra tanpa dengung',
    lesson: 'nun-sukun',
  },
  idghaam_shafawi: {
    name: 'Idgham mitslain',
    how: 'Mim mati bertemu mim, dileburkan dengan dengung',
    lesson: 'mim-sukun',
  },
  idghaam_mutajanisayn: {
    name: 'Idgham mutajanisain',
    how: 'Dua huruf semakhraj, yang pertama dileburkan',
    lesson: 'idgham',
  },
  idghaam_mutaqaribayn: {
    name: 'Idgham mutaqaribain',
    how: 'Dua huruf yang berdekatan makhrajnya, yang pertama dileburkan',
    lesson: 'idgham',
  },
  qalqalah: { name: 'Qalqalah', how: 'Huruf mati dipantulkan', lesson: 'qalqalah' },
};
