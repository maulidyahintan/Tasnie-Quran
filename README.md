# Tasnie Quran

Aplikasi gratis untuk membaca, menghafal, dan belajar tajwid Al-Qur'an. Bagian dari Tasnie Channel dan Tasnie Journey.
Satu kode untuk Android, iOS, dan web (React Native, Expo SDK 58, TypeScript).

## Menjalankan

```bash
yarn install
yarn web        # paling cepat untuk mencoba, buka di Chrome
yarn android    # butuh Android Studio
yarn ios        # butuh Xcode
```

Fitur menyimak memakai modul native, jadi **tidak berjalan di Expo Go**. `yarn android` dan `yarn ios`
sudah membuat development build. Tanpa Android Studio atau Xcode, gunakan build awan: `npx eas-cli@latest build`.

## Fitur

Cara memakai setiap fitur ada di [PANDUAN.md](PANDUAN.md) dan di dalam aplikasi (ikon tanda tanya di Beranda).

| Bagian | Isi |
| --- | --- |
| Beranda | Langit yang mengikuti waktu shalat, lanjut membaca, menu cepat, hafalan hari ini, khatam, ayat hari ini |
| Al-Qur'an | Per ayat atau 604 halaman mushaf, terjemahan, Latin, warna tajwid, tanda waqaf, huruf sampai sangat besar |
| Tiap ayat | Arti per kata, tafsir ringkas, hukum tajwidnya, tanda terakhir dibaca, simpan, catatan, salin, bagikan teks atau gambar |
| Pencarian | Nama surah, 2:255, halaman, atau kata dalam terjemahan |
| Murattal | 14 qori, ulangan per ayat (1 sampai 40 kali atau terus), per surah, per halaman, lanjut otomatis, berhenti otomatis, unduh luring |
| Hafalan | Aplikasi menyimak, kesalahan langsung diingatkan, jadwal murojaah otomatis, peta hafalan, kuis |
| Belajar | 28 huruf, 17 makhraj bergambar, sifat huruf, 7 langkah tahsin, perbaikan Al-Fatihah, 12 bab tajwid |
| Bacaan shalat | Saran surah tiap rakaat dari hafalan yang ditulis pengguna, bergilir, dengan pengingat di tiap waktu shalat |
| Ibadah | Waktu shalat 514 kota, pengingat, kiblat, tanggal Hijriah, doa dan dzikir berujukan, tasbih |
| Lainnya | Rencana khatam, tema terang, malam, dan hitam pekat, cadangan data ke berkas |

## Cara kerja menyimak

Suara diubah menjadi teks oleh pengenal suara bawaan perangkat (Google, Siri, atau Chrome), lalu dicocokkan kata per
kata oleh `src/domain/recitation/tracker.ts`. Tidak ada server dan tidak ada biaya.

Batasannya:

- Yang dinilai adalah **kata**, bukan makhraj, panjang pendek, atau dengung. Itu tetap perlu guru.
- Pengenal suara umumnya butuh internet, dan mutunya berbeda di tiap perangkat. Ia kadang "membetulkan" bacaan yang
  sedikit keliru. Mode Ketat mengurangi hal ini.
- Suara dikirim ke penyedia pengenal suara perangkat. Pengguna diberi tahu dan menyetujuinya sebelum mikrofon
  pertama kali menyala.

Mesin lain, misalnya Whisper khusus Al-Qur'an yang berjalan di perangkat, bisa dipasang dengan mengganti
`src/services/speech/recognizer.ts` saja.

## Susunan kode

```
src/
  app/        layar dan alamatnya (Expo Router)
  features/   komponen besar per fitur
  components/ komponen kecil yang dipakai bersama
  domain/     logika murni tanpa React: mushaf, penyimak, antrean, jadwal, kuis, shalat, bacaan shalat, khatam
  services/   penghubung ke audio, mikrofon, dan berkas
  stores/     data yang disimpan di perangkat (Zustand)
  content/    materi tajwid, makhraj, sifat, tahsin, dalil, doa
  data/       dibuat otomatis, jangan disunting manual
scripts/      penyusun data mushaf, doa, kota, kalender Hijriah, dan panduan
plugins/      pengaturan native Android tambahan
rilis/        teks, gambar, dan halaman privasi untuk Google Play
```

## Pemeriksaan

```bash
yarn run check      # tipe, lint, dan semua tes
yarn docs           # menulis PANDUAN.md dan rilis/privasi/index.html dari src/content/
yarn data:build     # mushaf, terjemahan, Latin, tafsir
yarn data:doa       # lafaz doa dari matan hadits
yarn data:kota      # koordinat kabupaten/kota
yarn data:hijriah   # awal bulan Hijriah, kriteria MABIMS
```

`data:build` mencocokkan setiap kata teks Tanzil dengan rilis KFGQPC dan berhenti bila ada satu huruf atau harakat
yang berbeda. Setiap contoh di materi adalah rujukan ayat, bukan ketikan, dan diuji terhadap anotasi tajwid mushaf.

## Sumber

| Data | Sumber | Lisensi |
| --- | --- | --- |
| Teks Utsmani | [Tanzil Project](https://tanzil.net) v1.1 | CC BY 3.0, teks tidak boleh diubah |
| Pembanding dan tanda waqaf | KFGQPC lewat [quran.ws/text](https://www.npmjs.com/package/@quran.ws/text) | CC BY 4.0 |
| Tata letak halaman | [@kmaslesa/holy-quran-word-by-word-min](https://www.npmjs.com/package/@kmaslesa/holy-quran-word-by-word-min) | ISC |
| Terjemahan, Latin, tafsir ringkas | Kementerian Agama RI lewat [quran-pack](https://www.npmjs.com/package/quran-pack) 1.0.0 | Paketnya ISC; isinya milik Kemenag, perlu konfirmasi izin |
| Arti per kata | API [Quran.com](https://quran.com), diunduh saat dibuka | Ikuti ketentuan Quran.com |
| Matan hadits | [fawazahmed0/hadith-api](https://github.com/fawazahmed0/hadith-api) | Unlicense |
| Waktu shalat, kiblat | [adhan](https://github.com/batoulapps/adhan-js), kriteria Kemenag | MIT |
| Koordinat kota | [geografis](https://github.com/drizki/geografis) | MIT |
| Anotasi tajwid | [cpfair/quran-tajweed](https://github.com/cpfair/quran-tajweed) | CC BY 4.0 |
| Audio ayat | [EveryAyah](https://everyayah.com) | Tidak mencantumkan lisensi |
| Audio kata | [Quran.com](https://quran.com) | Tidak mencantumkan lisensi |
| Font | Amiri Quran, Plus Jakarta Sans, Lora | SIL OFL 1.1 |

Materi tajwid mengikuti riwayat Hafs dari 'Ashim, thariq Asy-Syathibiyyah, dengan rujukan Tuhfatul Athfal dan
Al-Muqaddimah al-Jazariyyah.

## Rilis ke Google Play

Langkah lengkap, biaya, dan daftar izin yang harus dibereskan ada di [RILIS.md](RILIS.md). Teks dan gambar untuk halaman
toko ada di `rilis/`.
