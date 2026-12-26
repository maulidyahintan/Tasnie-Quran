import { Linking } from 'react-native';
import { AppText } from '../components/AppText';
import { Row } from '../components/Row';
import { RowGroup } from '../components/RowGroup';
import { Screen } from '../components/Screen';
import { Section } from '../components/Section';

const SOURCES: readonly { title: string; detail: string; url: string }[] = [
  {
    title: "Teks Al-Qur'an: Tanzil Project",
    url: 'https://tanzil.net',
    detail:
      'Rasm Utsmani v1.1, lisensi CC BY 3.0. Setiap kata dicocokkan otomatis dengan rilis mushaf KFGQPC 2026.',
  },
  {
    title: "Tanda waqaf: Mujamma' Malik Fahd, Madinah",
    url: 'https://qurancomplex.gov.sa',
    detail: 'Lewat himpunan data quran.ws/text, lisensi CC BY 4.0.',
  },
  {
    title: 'Terjemahan, Latin, dan tafsir ringkas: Kementerian Agama RI',
    url: 'https://quran.kemenag.go.id',
    detail:
      'Edisi penyempurnaan, lewat paket data quran-pack. Nomor catatan kaki disembunyikan agar mudah dibaca.',
  },
  {
    title: 'Warna tajwid: cpfair/quran-tajweed',
    url: 'https://github.com/cpfair/quran-tajweed',
    detail: 'Anotasi hukum tajwid riwayat Hafs, lisensi CC BY 4.0.',
  },
  { title: 'Audio per ayat: EveryAyah', url: 'https://everyayah.com', detail: 'Murattal para qori.' },
  {
    title: 'Audio per kata: Quran.com',
    url: 'https://quran.com',
    detail: 'Dipakai untuk contoh huruf dan pembetulan hafalan. Arti per kata juga dari sini.',
  },
  {
    title: 'Matan hadits doa dan dzikir',
    url: 'https://sunnah.com',
    detail:
      'Lafaz Arab disalin otomatis dari himpunan hadith-api, bukan diketik ulang. Nomor hadits tertulis di tiap doa.',
  },
  {
    title: 'Hisab waktu shalat dan kiblat: Adhan',
    url: 'https://github.com/batoulapps/adhan-js',
    detail: 'Kriteria Kementerian Agama: Subuh 20\u00B0, Isya 18\u00B0, ihtiyat 2 menit. Lisensi MIT.',
  },
  {
    title: 'Koordinat kota: geografis',
    url: 'https://github.com/drizki/geografis',
    detail: 'Titik tengah 514 kabupaten/kota, lisensi MIT.',
  },
  {
    title: 'Font: Amiri Quran',
    url: 'https://github.com/aliftype/amiri',
    detail: 'Lisensi SIL Open Font License.',
  },
];

export default function SourcesScreen() {
  return (
    <Screen title="Sumber dan rujukan">
      <Section title="Materi tajwid">
        <AppText>
          Disusun menurut riwayat Hafs dari &apos;Ashim, thariq Asy-Syathibiyyah, dengan rujukan matan
          Tuhfatul Athfal (Syaikh Sulaiman Al-Jamzuri) dan Al-Muqaddimah al-Jazariyyah (Imam Ibnul Jazari).
        </AppText>
        <AppText>
          Aplikasi ini alat bantu, bukan pengganti guru. Bacaan Al-Qur&apos;an diterima lewat talaqqi, yaitu
          belajar langsung dari guru yang bacaannya bersambung. Jika menemukan kekeliruan, mohon beri tahu
          kami agar segera diperbaiki.
        </AppText>
      </Section>
      <Section title="Tanggal Hijriah">
        <AppText>
          Dihitung dengan kriteria MABIMS (tinggi hilal 3 derajat, elongasi 6,4 derajat). Untuk Ramadan,
          Syawal, dan Zulhijah, ikuti hasil sidang isbat. Koreksi satu hari tersedia di Pengaturan.
        </AppText>
      </Section>
      <Section title="Data dan audio">
        <RowGroup>
          {SOURCES.map((source) => (
            <Row
              key={source.url}
              title={source.title}
              detail={source.detail}
              chevron
              onPress={() => void Linking.openURL(source.url)}
            />
          ))}
        </RowGroup>
      </Section>
    </Screen>
  );
}
