import TEXTS from '../data/doa.json';
import { getAyah } from '../domain/quran/repository';
import { getSurah } from '../domain/quran/surahs';
import type { AyahRef } from '../domain/quran/types';
import { toArabicDigits } from '../utils/digits';

export type DoaId = keyof typeof TEXTS;

/**
 * Lafaz Arab hadits disalin otomatis dari kitabnya (scripts/build-doa-data.mjs),
 * sedangkan doa dari Al-Qur'an diambil dari teks mushaf aplikasi. Tidak ada yang
 * diketik ulang. Hanya riwayat shahih atau hasan yang dimasukkan.
 */
export interface Doa {
  readonly id: string;
  readonly title: string;
  /** Kosong berarti memakai terjemahan ayatnya. */
  readonly meaning?: string;
  readonly source: string;
  /** Berapa kali dibaca menurut riwayatnya. */
  readonly count?: number;
  readonly note?: string;
  readonly text?: DoaId;
  /** Doa dari Al-Qur'an; `start` ialah kata imla'i tempat doanya dimulai. */
  readonly ayahs?: readonly (AyahRef & { readonly start?: string })[];
}

export interface DoaCollection {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly intro: string;
  readonly items: readonly Doa[];
}

const hadith = (
  id: DoaId,
  title: string,
  source: string,
  meaning: string,
  extra?: Pick<Doa, 'count' | 'note'>,
): Doa => ({ id, text: id, title, source, meaning, ...extra });

const AYAT_KURSI: Doa = {
  id: 'ayat-kursi',
  title: 'Ayat Kursi',
  ayahs: [{ surah: 2, ayah: 255 }],
  source: "HR. An-Nasa'i dan Ath-Thabrani dari Ubay bin Ka'ab, sanadnya baik (Shahih At-Targhib no. 662)",
  note: 'Penjagaan dari gangguan jin sampai petang bila dibaca pagi, dan sampai pagi bila dibaca petang.',
};

const TIGA_QUL: Doa = {
  id: 'tiga-qul',
  title: 'Al-Ikhlas, Al-Falaq, An-Nas',
  count: 3,
  ayahs: [112, 113, 114].flatMap((surah) =>
    Array.from({ length: surah === 112 ? 4 : surah === 113 ? 5 : 6 }, (_, i) => ({ surah, ayah: i + 1 })),
  ),
  meaning: 'Dibaca berurutan ketiganya, lalu diulang sampai tiga kali. Mencukupimu dari segala sesuatu.',
  source: 'HR. Abu Dawud no. 5082, hasan',
};

const SHARED = {
  istighfar: hadith(
    'sayyidul-istighfar',
    'Sayyidul istighfar',
    'HR. Al-Bukhari no. 6306, dari Syaddad bin Aus',
    'Ya Allah, Engkau Rabbku, tidak ada sembahan yang berhak disembah selain Engkau. Engkau menciptakanku dan aku hamba-Mu. Aku memegang perjanjian dan janji-Mu semampuku. Aku berlindung kepada-Mu dari keburukan perbuatanku. Aku mengakui nikmat-Mu kepadaku dan aku mengakui dosaku, maka ampunilah aku. Sungguh, tidak ada yang mengampuni dosa selain Engkau.',
    { note: 'Yang membacanya dengan yakin lalu wafat pada hari atau malam itu termasuk penghuni surga.' },
  ),
  afiyah: hadith(
    'afiyah',
    'Memohon keselamatan',
    'HR. Abu Dawud no. 5074, shahih, dari Ibnu Umar',
    'Ya Allah, aku memohon keselamatan kepada-Mu di dunia dan akhirat. Ya Allah, aku memohon ampunan dan keselamatan dalam agamaku, duniaku, keluargaku, dan hartaku. Ya Allah, tutuplah aibku dan tenteramkanlah rasa takutku. Ya Allah, jagalah aku dari depan, belakang, kanan, kiri, dan atasku. Aku berlindung dengan keagungan-Mu agar tidak dibinasakan dari bawahku.',
  ),
  fathir: hadith(
    'fathir',
    'Berlindung dari diri sendiri dan setan',
    'HR. Abu Dawud no. 5067, shahih, dari Abu Hurairah',
    'Ya Allah, Pencipta langit dan bumi, Yang mengetahui yang gaib dan yang nyata, Rabb dan Pemilik segala sesuatu. Aku bersaksi bahwa tidak ada sembahan yang berhak disembah selain Engkau. Aku berlindung kepada-Mu dari kejahatan diriku, serta kejahatan setan dan ajakannya berbuat syirik.',
    { note: 'Diajarkan Nabi kepada Abu Bakar untuk dibaca pagi, petang, dan saat hendak tidur.' },
  ),
  bismillah: hadith(
    'bismillah-perlindungan',
    'Perlindungan dengan nama Allah',
    'HR. Abu Dawud no. 5088, shahih, dari Utsman bin Affan',
    'Dengan nama Allah, yang bersama nama-Nya tidak ada sesuatu pun di bumi dan di langit yang dapat membahayakan. Dia Maha Mendengar, Maha Mengetahui.',
    { count: 3 },
  ),
  tasbih: hadith(
    'tasbih-seratus',
    'Tasbih dan tahmid',
    'HR. Muslim no. 2692, dari Abu Hurairah',
    'Mahasuci Allah dan segala puji bagi-Nya.',
    { count: 100 },
  ),
};

export const DOA_COLLECTIONS: readonly DoaCollection[] = [
  {
    id: 'pagi',
    title: 'Dzikir pagi',
    summary: 'Setelah Subuh sampai matahari meninggi',
    intro: 'Baca dengan tenang. Sentuh angka hitungan setiap selesai satu bacaan.',
    items: [
      AYAT_KURSI,
      TIGA_QUL,
      hadith(
        'bika-pagi',
        'Doa memasuki pagi',
        'HR. At-Tirmidzi no. 3391, shahih, dari Abu Hurairah',
        'Ya Allah, dengan-Mu kami memasuki pagi, dengan-Mu kami memasuki petang, dengan-Mu kami hidup, dengan-Mu kami mati, dan kepada-Mu tempat kembali.',
      ),
      SHARED.istighfar,
      SHARED.fathir,
      SHARED.bismillah,
      SHARED.afiyah,
      hadith(
        'ilmu-bermanfaat',
        'Memohon ilmu, rezeki, dan amal',
        'HR. Ibnu Majah no. 925, dishahihkan Al-Albani, dari Ummu Salamah',
        'Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik, dan amal yang diterima.',
        { note: 'Dibaca setelah salam shalat Subuh.' },
      ),
      hadith(
        'tasbih-pagi',
        'Tasbih yang berat timbangannya',
        'HR. Muslim no. 2726, dari Juwairiyah',
        'Mahasuci Allah dan segala puji bagi-Nya, sebanyak makhluk-Nya, seridha diri-Nya, seberat Arasy-Nya, dan sebanyak tinta kalimat-Nya.',
        { count: 3 },
      ),
      SHARED.tasbih,
      hadith(
        'tahlil-seratus',
        'Tahlil seratus kali sehari',
        'HR. Al-Bukhari no. 3293 dan Muslim no. 2691, dari Abu Hurairah',
        'Tidak ada sembahan yang berhak disembah selain Allah semata, tidak ada sekutu bagi-Nya. Milik-Nya kerajaan dan bagi-Nya segala puji. Dia Mahakuasa atas segala sesuatu.',
        { count: 100, note: 'Menjadi benteng dari setan pada hari itu sampai petang.' },
      ),
    ],
  },
  {
    id: 'petang',
    title: 'Dzikir petang',
    summary: 'Setelah Asar sampai malam',
    intro: 'Baca dengan tenang. Sentuh angka hitungan setiap selesai satu bacaan.',
    items: [
      AYAT_KURSI,
      TIGA_QUL,
      hadith(
        'malam',
        'Doa memasuki malam',
        "HR. Muslim no. 2723, dari Ibnu Mas'ud",
        'Kami memasuki petang dan kerajaan pun milik Allah. Segala puji bagi Allah. Tidak ada sembahan yang berhak disembah selain Allah semata, tidak ada sekutu bagi-Nya. Milik-Nya kerajaan dan bagi-Nya segala puji. Dia Mahakuasa atas segala sesuatu. Ya Rabb, aku memohon kebaikan malam ini dan sesudahnya, dan aku berlindung dari keburukan malam ini dan sesudahnya. Ya Rabb, aku berlindung dari kemalasan dan buruknya usia tua. Ya Rabb, aku berlindung dari azab neraka dan azab kubur.',
        {
          note: 'Pada pagi hari Nabi membacanya juga, dengan awalan "Ashbahnaa wa ashbahal mulku lillaah".',
        },
      ),
      hadith(
        'bika-petang',
        'Doa memasuki petang',
        'HR. At-Tirmidzi no. 3391, shahih, dari Abu Hurairah',
        'Ya Allah, dengan-Mu kami memasuki petang, dengan-Mu kami memasuki pagi, dengan-Mu kami hidup, dengan-Mu kami mati, dan kepada-Mu kebangkitan.',
      ),
      SHARED.istighfar,
      SHARED.fathir,
      SHARED.bismillah,
      SHARED.afiyah,
      hadith(
        'kalimat-sempurna',
        'Berlindung dengan kalimat Allah',
        'HR. Muslim no. 2709, dari Abu Hurairah',
        'Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari kejahatan makhluk yang Dia ciptakan.',
        { note: 'Dibaca petang hari, juga ketika singgah di suatu tempat (Muslim no. 2708).' },
      ),
      SHARED.tasbih,
    ],
  },
  {
    id: 'setelah-shalat',
    title: 'Dzikir setelah shalat',
    summary: 'Dibaca sesudah salam shalat wajib',
    intro: 'Urutan ini memudahkan menghafal. Yang utama adalah membacanya dengan hadir hati.',
    items: [
      hadith(
        'istighfar',
        'Istighfar',
        'HR. Muslim no. 591, dari Tsauban',
        'Aku memohon ampun kepada Allah.',
        { count: 3 },
      ),
      hadith(
        'antas-salam',
        'Memuji Allah, As-Salam',
        'HR. Muslim no. 591, dari Tsauban',
        'Ya Allah, Engkau As-Salam dan dari-Mu keselamatan. Mahaberkah Engkau, Pemilik keagungan dan kemuliaan.',
      ),
      {
        id: 'tasbih-shalat',
        title: 'Subhanallah, Alhamdulillah, Allahu akbar',
        count: 33,
        meaning: 'Masing-masing 33 kali: Mahasuci Allah, segala puji bagi Allah, Allah Mahabesar.',
        source: 'HR. Muslim no. 597, dari Abu Hurairah',
        note: 'Bisa dihitung dengan tasbih digital di menu Doa.',
      },
      hadith(
        'penutup-seratus',
        'Penggenap seratus',
        'HR. Muslim no. 597, dari Abu Hurairah',
        'Tidak ada sembahan yang berhak disembah selain Allah semata, tidak ada sekutu bagi-Nya. Milik-Nya kerajaan dan bagi-Nya segala puji. Dia Mahakuasa atas segala sesuatu.',
        { note: 'Diampuni dosanya walaupun sebanyak buih di lautan.' },
      ),
      {
        ...AYAT_KURSI,
        id: 'ayat-kursi-shalat',
        source: "HR. An-Nasa'i dalam As-Sunan Al-Kubra dari Abu Umamah, dinilai baik oleh Al-Mundziri",
        note: 'Tidak ada yang menghalanginya masuk surga selain kematian.',
      },
      hadith(
        'ainni',
        'Memohon pertolongan beribadah',
        "HR. Abu Dawud no. 1522, shahih, dari Mu'adz bin Jabal",
        'Ya Allah, tolonglah aku untuk mengingat-Mu, bersyukur kepada-Mu, dan beribadah dengan baik kepada-Mu.',
      ),
    ],
  },
  {
    id: 'quran',
    title: "Doa dari Al-Qur'an",
    summary: 'Doa para nabi dan orang saleh',
    intro: 'Sentuh rujukannya untuk membuka ayat lengkapnya di mushaf.',
    items: [
      quran('Kebaikan dunia dan akhirat', 2, 201, 'ربنا'),
      quran('Dikuatkan dan dimaafkan', 2, 286, 'ربنا'),
      quran('Hati yang tetap dalam hidayah', 3, 8),
      quran('Taubat Nabi Adam', 7, 23, 'ربنا'),
      quran('Anak keturunan yang menegakkan shalat', 14, 40),
      quran('Ampunan untuk orang tua', 14, 41),
      quran('Kasih sayang untuk orang tua', 17, 24, 'رب'),
      quran('Pemuda Al-Kahfi', 18, 10, 'ربنا'),
      {
        id: 'q-20-25',
        title: 'Lapang dada dan lancar bicara',
        ayahs: [
          { surah: 20, ayah: 25, start: 'رب' },
          { surah: 20, ayah: 26 },
          { surah: 20, ayah: 27 },
          { surah: 20, ayah: 28 },
        ],
        source: 'QS. Thaha: 25-28',
      },
      quran('Ditambah ilmu', 20, 114, 'رب'),
      quran('Doa Nabi Yunus saat sempit', 21, 87, 'لا'),
      quran('Pasangan dan anak penyejuk mata', 25, 74, 'ربنا'),
      quran('Mensyukuri nikmat', 27, 19, 'رب'),
      quran('Memohon kebaikan rezeki', 28, 24, 'رب'),
      quran('Hati bersih dari dengki', 59, 10, 'ربنا'),
    ],
  },
  {
    id: 'harian',
    title: 'Doa sehari-hari',
    summary: 'Tidur, makan, keluar rumah, bepergian',
    intro: 'Doa pendek yang mudah dihafal, juga untuk anak-anak.',
    items: [
      hadith(
        'tidur',
        'Sebelum tidur',
        'HR. Al-Bukhari no. 6312, dari Hudzaifah',
        'Dengan nama-Mu aku mati dan aku hidup.',
      ),
      hadith(
        'bangun',
        'Bangun tidur',
        'HR. Al-Bukhari no. 6312, dari Hudzaifah',
        'Segala puji bagi Allah yang menghidupkan kami setelah mematikan kami, dan kepada-Nya kebangkitan.',
      ),
      hadith(
        'masuk-kamar-kecil',
        'Masuk kamar kecil',
        'HR. Al-Bukhari no. 142, dari Anas',
        'Ya Allah, aku berlindung kepada-Mu dari setan laki-laki dan setan perempuan.',
      ),
      hadith(
        'keluar-kamar-kecil',
        'Keluar kamar kecil',
        'HR. Abu Dawud no. 30, shahih, dari Aisyah',
        'Aku memohon ampunan-Mu.',
      ),
      hadith(
        'setelah-wudhu',
        'Setelah wudhu',
        'HR. Muslim no. 234, dari Uqbah bin Amir',
        'Aku bersaksi bahwa tidak ada sembahan yang berhak disembah selain Allah semata, tidak ada sekutu bagi-Nya, dan aku bersaksi bahwa Muhammad adalah hamba dan utusan-Nya.',
      ),
      hadith(
        'keluar-rumah',
        'Keluar rumah',
        'HR. Abu Dawud no. 5095, shahih, dari Anas',
        'Dengan nama Allah, aku bertawakal kepada Allah. Tidak ada daya dan kekuatan kecuali dengan pertolongan Allah.',
      ),
      hadith(
        'masuk-masjid',
        'Masuk masjid',
        'HR. Muslim no. 713',
        'Ya Allah, bukakanlah untukku pintu-pintu rahmat-Mu.',
      ),
      hadith('keluar-masjid', 'Keluar masjid', 'HR. Muslim no. 713', 'Ya Allah, aku memohon karunia-Mu.'),
      hadith(
        'setelah-adzan',
        'Setelah adzan',
        'HR. Al-Bukhari no. 614, dari Jabir',
        'Ya Allah, Rabb seruan yang sempurna ini dan shalat yang ditegakkan, berilah Muhammad wasilah dan keutamaan, dan bangkitkanlah beliau pada kedudukan terpuji yang Engkau janjikan.',
      ),
      {
        id: 'sebelum-makan',
        title: 'Sebelum makan',
        ayahs: [{ surah: 1, ayah: 1 }],
        meaning: 'Awali dengan menyebut nama Allah. Cukup membaca "bismillah".',
        source: 'HR. Abu Dawud no. 3767, shahih, dari Aisyah',
      },
      hadith(
        'lupa-basmalah',
        'Lupa membaca bismillah',
        'HR. Abu Dawud no. 3767, shahih, dari Aisyah',
        'Dengan nama Allah di awal dan di akhirnya.',
      ),
      hadith(
        'sesudah-makan',
        'Sesudah makan',
        "HR. At-Tirmidzi no. 3458, hasan, dari Mu'adz bin Anas",
        'Segala puji bagi Allah yang memberiku makanan ini dan merezekikannya kepadaku tanpa daya dan kekuatan dariku.',
      ),
      hadith(
        'berbuka',
        'Berbuka puasa',
        'HR. Abu Dawud no. 2357, hasan, dari Ibnu Umar',
        'Telah hilang dahaga, telah basah urat-urat, dan telah tetap pahala, insyaallah.',
      ),
      hadith(
        'hujan',
        'Saat hujan turun',
        'HR. Al-Bukhari no. 1032, dari Aisyah',
        'Hujan lebat yang bermanfaat.',
      ),
      hadith(
        'bepergian',
        'Naik kendaraan dan bepergian',
        'HR. Muslim no. 1342, dari Ibnu Umar',
        'Mahasuci Allah yang menundukkan ini untuk kami, padahal kami tidak mampu menguasainya. Sungguh, kepada Rabb kami, kami akan kembali. Ya Allah, dalam perjalanan ini kami memohon kebaikan, takwa, dan amal yang Engkau ridhai. Ya Allah, mudahkanlah perjalanan kami dan dekatkanlah jaraknya. Ya Allah, Engkau teman dalam perjalanan dan penjaga keluarga. Ya Allah, aku berlindung kepada-Mu dari beratnya perjalanan, pemandangan yang menyedihkan, dan keadaan buruk saat kembali pada harta dan keluarga.',
        { note: 'Didahului takbir tiga kali.' },
      ),
      hadith(
        'gelisah',
        'Saat gelisah atau berutang',
        'HR. Al-Bukhari no. 6369, dari Anas',
        'Ya Allah, aku berlindung kepada-Mu dari gelisah dan sedih, lemah dan malas, pengecut dan kikir, lilitan utang, dan tekanan orang.',
      ),
      hadith(
        'menjenguk-sakit',
        'Mendoakan orang sakit',
        'HR. Al-Bukhari no. 5743, dari Aisyah',
        'Ya Allah, Rabb manusia, hilangkanlah penyakit ini. Sembuhkanlah, Engkaulah Yang Menyembuhkan. Tidak ada kesembuhan selain kesembuhan dari-Mu, kesembuhan yang tidak menyisakan penyakit.',
      ),
      hadith(
        'penutup-majelis',
        'Penutup majelis',
        'HR. At-Tirmidzi no. 3433, shahih, dari Abu Hurairah',
        'Mahasuci Engkau, ya Allah, dan segala puji bagi-Mu. Aku bersaksi bahwa tidak ada sembahan yang berhak disembah selain Engkau. Aku memohon ampun dan bertobat kepada-Mu.',
      ),
    ],
  },
  {
    id: 'pilihan',
    title: 'Doa dalam ibadah',
    summary: 'Sebelum salam, qunut witir, Lailatul Qadar',
    intro: 'Doa yang diajarkan Nabi untuk dibaca di dalam shalat dan pada waktu-waktu yang mustajab.',
    items: [
      hadith(
        'sebelum-salam',
        'Setelah tasyahud, sebelum salam',
        'HR. Muslim no. 588, dari Abu Hurairah',
        'Ya Allah, aku berlindung kepada-Mu dari azab Jahanam, azab kubur, fitnah hidup dan mati, serta keburukan fitnah Al-Masih Dajjal.',
      ),
      hadith(
        'ampunan-shalat',
        'Memohon ampunan di dalam shalat',
        'HR. Al-Bukhari no. 6326, dari Abu Bakar',
        'Ya Allah, aku telah banyak menzalimi diriku, dan tidak ada yang mengampuni dosa selain Engkau. Ampunilah aku dengan ampunan dari sisi-Mu dan rahmatilah aku. Sungguh, Engkau Maha Pengampun, Maha Penyayang.',
      ),
      hadith(
        'qunut-witir',
        'Qunut witir',
        'HR. Abu Dawud no. 1425, shahih, dari Al-Hasan bin Ali',
        'Ya Allah, berilah aku petunjuk bersama orang yang Engkau beri petunjuk, keselamatan bersama orang yang Engkau beri keselamatan, dan lindungan bersama orang yang Engkau lindungi. Berkahilah apa yang Engkau berikan dan jagalah aku dari keburukan yang Engkau tetapkan. Engkau yang menetapkan dan tidak ada yang menetapkan atas-Mu. Tidak hina orang yang Engkau tolong dan tidak mulia orang yang Engkau musuhi. Mahaberkah Engkau, Rabb kami, dan Mahatinggi.',
      ),
      hadith(
        'lailatul-qadar',
        'Malam Lailatul Qadar',
        'HR. Ibnu Majah no. 3850, shahih, dari Aisyah',
        'Ya Allah, Engkau Maha Pemaaf dan menyukai maaf, maka maafkanlah aku.',
      ),
      hadith(
        'hidayah',
        'Petunjuk dan kecukupan',
        "HR. Muslim no. 2721, dari Ibnu Mas'ud",
        'Ya Allah, aku memohon kepada-Mu petunjuk, ketakwaan, kehormatan diri, dan kecukupan.',
      ),
      hadith(
        'kebaikan-dunia',
        'Doa yang paling sering dibaca Nabi',
        'HR. Al-Bukhari no. 6389, dari Anas',
        'Wahai Rabb kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan lindungilah kami dari azab neraka.',
      ),
    ],
  },
];

export const getDoaCollection = (id: string): DoaCollection | undefined =>
  DOA_COLLECTIONS.find((item) => item.id === id);

/** Lafaz Arab siap tampil, atau null untuk dzikir yang cukup disebut namanya. */
export function doaArabic(doa: Doa): string | null {
  if (doa.text) return TEXTS[doa.text];
  if (!doa.ayahs) return null;
  return doa.ayahs
    .map(({ start, ...ref }) => {
      const { words, imlai } = getAyah(ref);
      const from = start ? imlai.indexOf(start) : 0;
      if (from < 0) throw new Error(`Kata awal doa tidak ada di ${ref.surah}:${ref.ayah}`);
      const text = words.slice(from).join(' ');
      return doa.ayahs!.length > 1 ? `${text} \u06DD${toArabicDigits(ref.ayah)}` : text;
    })
    .join(' ');
}

export const doaMeaning = (doa: Doa): string =>
  doa.meaning ?? (doa.ayahs ?? []).map((ref) => getAyah(ref).translation).join(' ');

function quran(title: string, surah: number, ayah: number, start?: string): Doa {
  return {
    id: `q-${surah}-${ayah}`,
    title,
    ayahs: [{ surah, ayah, start }],
    source: `QS. ${getSurah(surah).name}: ${ayah}`,
  };
}
