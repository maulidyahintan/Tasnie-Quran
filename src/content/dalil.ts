/** Dalil keutamaan Al-Qur'an. Hanya riwayat shahih atau hasan, lengkap dengan nomornya. */
export interface Dalil {
  readonly arabic: string;
  readonly text: string;
  readonly source: string;
}

export const DALIL: readonly Dalil[] = [
  {
    arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
    text: "Sebaik-baik kalian adalah orang yang mempelajari Al-Qur'an dan mengajarkannya.",
    source: 'HR. Al-Bukhari no. 5027, dari Utsman bin Affan',
  },
  {
    arabic: 'تَعَاهَدُوا الْقُرْآنَ فَوَالَّذِي نَفْسِي بِيَدِهِ لَهُوَ أَشَدُّ تَفَصِّيًا مِنَ الإِبِلِ فِي عُقُلِهَا',
    text: "Jagalah (hafalan) Al-Qur'an. Demi Dzat yang jiwaku di tangan-Nya, sungguh ia lebih mudah lepas daripada unta dari ikatannya.",
    source: "HR. Al-Bukhari no. 5033, dari Abu Musa Al-Asy'ari",
  },
  {
    arabic: 'وَالَّذِي يَقْرَأُ الْقُرْآنَ وَيَتَتَعْتَعُ فِيهِ وَهُوَ عَلَيْهِ شَاقٌّ لَهُ أَجْرَانِ',
    text: "Orang yang membaca Al-Qur'an dengan terbata-bata dan merasa berat, baginya dua pahala.",
    source: 'HR. Muslim no. 798, dari Aisyah',
  },
  {
    arabic: 'مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ',
    text: 'Siapa membaca satu huruf dari Kitab Allah, baginya satu kebaikan, dan satu kebaikan dilipatgandakan sepuluh.',
    source: "HR. At-Tirmidzi no. 2910, hasan shahih, dari Ibnu Mas'ud",
  },
];

export const dalilOfDay = (day: number): Dalil => DALIL[day % DALIL.length];
