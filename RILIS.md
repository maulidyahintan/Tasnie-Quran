# Panduan rilis ke Google Play

Dari laptop sampai aplikasi bisa diunduh siapa saja, dengan biaya serendah mungkin. Aturan dan harga diperiksa
24 Desember 2026; tautan resminya ada di bagian akhir.

## Biaya

| Kebutuhan | Pakai | Biaya |
| --- | --- | --- |
| Akun Google Play | Play Console | **US$25, sekali seumur hidup. Tidak bisa gratis** |
| Membuat berkas aplikasi | Expo EAS, paket Free | Gratis, 15 build Android per bulan |
| Database dan server | Tidak diperlukan, lihat di bawah | Gratis |
| Halaman kebijakan privasi | GitHub Pages | Gratis |
| Pengingat shalat dan murojaah | Dibuat di HP | Gratis |
| Laporan error | Android vitals di Play Console | Gratis |

Kartu untuk membayar US$25 harus kartu kredit atau debit Visa, Mastercard, atau American Express. Kartu prabayar ditolak.

## Database: belum perlu

Hafalan, catatan, dan pengaturan disimpan di HP. Murattal diambil dari EveryAyah, arti per kata dari Quran.com.
Tidak ada server yang harus dibayar atau dijaga, berapa pun jumlah pengguna.

Data pengguna tetap punya cadangan:

- **Otomatis.** Bila pencadangan Android menyala, data disalin ke Google Drive pengguna, gratis, paling banyak 25 MB.
  Murattal unduhan sudah dikecualikan supaya tidak menghabiskan jatah itu.
- **Manual.** Pengaturan, lalu Simpan cadangan.

Server baru dibutuhkan bila ingin ada login, hafalan yang sama di beberapa HP, atau pantauan guru dan orang tua.
Langkahnya ada di [Lampiran: database gratis](#lampiran-database-gratis).

## Jadwal

| Tahap | Lama |
| --- | --- |
| 0. Bereskan izin dan pemeriksaan materi | Tergantung balasan pihak lain, mulai hari ini |
| 1 sampai 4. Akun, build, uji di HP, halaman privasi | Beberapa hari, termasuk verifikasi identitas |
| 5 sampai 7. Isi Play Console dan tes tertutup | Minimal 14 hari berturut-turut |
| 8. Ajukan produksi | Biasanya paling lama 7 hari |

## 0. Yang harus beres sebelum publik

Bagian ini bisa membuat aplikasi ditolak atau diturunkan, jadi jangan dilewati.

- [ ] Izin Kemenag (LPMQ) untuk terjemahan, Latin, dan tafsir ringkas
- [ ] Izin EveryAyah dan Quran.com untuk audio serta arti per kata
- [ ] Guru tahsin bersanad memeriksa materi tajwid, doa, dan saran bacaan shalat
- [ ] Fitur menyimak, pengingat, kompas, murattal saat layar terkunci, dan cadangan dites di HP asli

Sambil menunggu balasan, langkah 1 sampai 6 sudah bisa dikerjakan.

## 1. Buat akun Play Console

Buka <https://play.google.com/console/signup>. Jenis akun menentukan syaratnya:

| | Pribadi | Organisasi |
| --- | --- | --- |
| Cocok bila | Rilis atas nama sendiri | TechKuHouse sudah punya dokumen badan usaha |
| Syarat | KTP dan HP Android | Nomor D-U-N-S (gratis, sampai 30 hari) dan dokumen usaha |
| Tes 12 orang selama 14 hari | Wajib | Tidak wajib |
| Yang tampil di Play Store | Nama legalmu | Nama legal, alamat, nomor D-U-N-S, dan kontak usaha |

Isi nama legal persis seperti di KTP. Bila verifikasi gagal, uang pendaftaran tidak kembali.

## 2. Simpan kode di Git

EAS membaca proyek dari Git. Hapus dulu folder `_to_delete`, lalu:

```bash
cd ~/MobileApp/tasnie-quran
git init
git add .
git commit -m "Tasnie Quran 2.2.0"
```

Unggah juga ke repositori GitHub **privat** sebagai cadangan kode.

## 3. Buat APK dan coba di HP

```bash
yarn install
npx eas-cli@latest login      # buat akun gratis dulu di expo.dev
npx eas-cli@latest init       # menulis ID proyek ke app.json, lalu commit
npx eas-cli@latest build --platform android --profile preview
```

Saat ditanya soal keystore, pilih dibuatkan oleh EAS. Setelah selesai, buka tautan atau kode QR-nya di HP Android dan
pasang APK. Antrean paket gratis kadang lebih dari satu jam.

Coba semua hal di daftar langkah 0, lalu catat yang aneh sebelum lanjut.

Nama paket `id.tasnie.quran` di `app.json` **tidak bisa diganti** setelah aplikasi diunggah. Kalau ingin mengubahnya,
ubah sekarang.

## 4. Terbitkan kebijakan privasi

Halamannya sudah jadi: `rilis/privasi/index.html`. Isinya sama dengan layar Kebijakan privasi di aplikasi.

1. Buat repositori GitHub **publik** baru, misalnya `tasnie-quran-privasi`. Jangan pakai repositori kode.
2. Unggah `index.html` tadi.
3. Buka Settings, Pages, pilih branch `main` dan folder `/ (root)`, lalu Save.
4. Alamatnya menjadi `https://maulidyahintan.github.io/tasnie-quran-privasi/`. Pastikan bisa dibuka tanpa login.

Bila isinya berubah, sunting `src/content/privacy.ts`, jalankan `yarn docs`, lalu unggah ulang halamannya.

## 5. Buat aplikasi di Play Console

Klik **Create app**: nama `Tasnie Quran: Hafalan & Shalat`, bahasa Indonesia, **App**, **Free**. Aplikasi yang sudah terbit gratis tidak
bisa diubah menjadi berbayar.

Lalu isi halaman toko dari folder `rilis/`:

| Isian | Berkas |
| --- | --- |
| Judul, deskripsi singkat, deskripsi lengkap | `rilis/teks-toko.md` |
| Ikon 512 x 512 | `rilis/gambar/ikon-512.png` |
| Feature graphic 1024 x 500 | `rilis/gambar/feature-graphic.png` |
| Tangkapan layar HP | `rilis/gambar/1-...png` sampai `6-...png` |

Tangkapan layar itu diambil dari versi web. Ganti dengan tangkapan dari HP asli bila tampilannya berbeda.

## 6. Isi halaman App content

| Bagian | Jawaban |
| --- | --- |
| Privacy policy | Alamat dari langkah 4 |
| Ads | Tidak ada iklan |
| App access | Semua fitur terbuka tanpa login |
| Content rating | Isi kuesionernya dengan jujur, kategori referensi atau pendidikan |
| Target audience | **13 tahun ke atas** |
| Data safety | Lihat tabel berikutnya |
| Foreground service | Media playback: murattal tetap berjalan saat layar terkunci. Perlu tautan video |

**Target usia.** Bila usia di bawah 13 dicentang, berlaku aturan Families yang lebih ketat, termasuk soal data mikrofon
anak. Aplikasi ini belum disiapkan untuk itu. Jadi jangan pakai gambar atau kata yang mengajak anak di halaman toko.

**Video foreground service.** Rekam layar HP: buka surah, tekan Dengarkan, kunci layar, murattal tetap berbunyi, lalu
hentikan dari layar kunci. Unggah ke YouTube sebagai Unlisted dan tempel tautannya.

**Data safety.** Jawaban yang hati-hati untuk versi ini:

| Pertanyaan | Jawaban |
| --- | --- |
| Apakah aplikasi mengumpulkan data? | Ya, hanya rekaman suara |
| Audio, Voice or sound recordings | Collected, opsional, untuk App functionality |
| Diproses sementara (ephemeral)? | Tidak, karena penyedia pengenal suara di luar kendali kita |
| Dibagikan (shared)? | Tidak, karena pengguna menyetujui penjelasannya dulu di aplikasi |
| Lokasi, nama, email, kontak | Tidak dikumpulkan. Lokasi hanya dihitung di HP |
| Dienkripsi saat dikirim? | Ya |
| Bisa meminta penghapusan data? | Tidak, karena kita tidak menyimpan apa pun |

Suara dihitung sebagai dikumpulkan karena bisa keluar dari HP lewat pengenal suara Google, walau tidak sampai ke kita.
Kamu yang menandatangani formulir ini, jadi baca ulang penjelasan Google sebelum mengirim.

## 7. Unggah dan jalankan tes tertutup

```bash
npx eas-cli@latest build --platform android --profile production
```

Hasilnya berkas `.aab`. Unduh dari expo.dev, lalu di Play Console:

1. **Internal testing**, Create new release. Saat ditanya kunci, pilih **Google-generated key**. Unggah `.aab`, simpan,
   dan pasang lewat tautan penguji. Pastikan aman di HP sendiri.
2. **Closed testing**, buat daftar email penguji, pakai rilis yang sama, lalu kirim untuk ditinjau.
3. Bagikan tautan ikut tes. Setiap penguji harus membuka tautan dengan akun Google-nya, menekan ikut, lalu memasang
   aplikasinya dari Play Store.

Aturan untuk akun pribadi:

- Minimal **12 penguji** ikut terus selama **14 hari berturut-turut**. Internal testing tidak dihitung.
- Undang 18 sampai 20 orang, supaya hitungannya aman bila ada yang keluar.
- Minta mereka benar-benar memakai aplikasinya dan mengirim masukan. Google menanyakan ini saat pengajuan.
- Jangan membeli penguji palsu.

APK dari langkah 3 dan aplikasi dari Play Store ditandatangani kunci berbeda. Penguji yang sudah memasang APK perlu
menyimpan cadangan, menghapus APK, lalu memasang yang dari Play Store.

Pesan siap kirim:

> Assalamu'alaikum. Saya sedang menguji aplikasi Tasnie Quran sebelum rilis di Play Store. Boleh minta tolong pasang
> lewat tautan ini dan jangan keluar dari tes selama 14 hari? Kalau ada yang aneh atau membingungkan, kirim tangkapan
> layarnya ke saya. Jazakumullahu khairan. [tautan]

## 8. Ajukan ke produksi

Setelah 14 hari, tombol **Apply for production** di Dashboard menyala. Siapkan jawaban untuk:

- Bagaimana mencari penguji, dan fitur apa yang mereka pakai
- Masukan yang diterima dan cara mengumpulkannya
- Apa yang diperbaiki dari masukan itu
- Siapa pengguna aplikasinya dan apa manfaatnya

Bila disetujui, buka **Production**, buat rilis, pilih negara, dan mulai dari 20% pengguna. Naikkan bila tidak ada
laporan error di Android vitals.

## 9. Merilis pembaruan

1. Naikkan `version` di `app.json`. Nomor build naik sendiri.
2. Jalankan `yarn run check`, lalu commit.
3. Jalankan build `production`, unggah `.aab` ke Internal testing, coba, lalu promosikan ke Production.

Setelah terbiasa, unggah bisa lewat `npx eas-cli@latest submit --platform android --latest`. Perintah ini butuh kunci
Google Service Account yang disimpan di expo.dev. Jangan pernah memasukkan kunci itu ke Git.

Google menaikkan target Android setiap tahun, biasanya berlaku 31 Agustus. Versi ini sudah menarget Android 16 (API 36)
sesuai syarat sekarang. Perbarui Expo SDK sebelum Agustus 2027.

## Bila kuota build habis

Build di Mac sendiri, gratis tanpa batas, asalkan Android Studio terpasang:

```bash
npx eas-cli@latest build --platform android --profile production --local
```

## Lampiran: database gratis

Kerjakan hanya bila fitur login benar-benar dibutuhkan. Pilihan yang cocok adalah **Supabase**, karena berisi Postgres
dan login sekaligus.

Batas paket gratis: 500 MB database, 50.000 pengguna aktif per bulan, dan 2 proyek. Proyek **berhenti sementara bila
tidak dipakai seminggu**, dan tidak ada cadangan otomatis.

1. Buat proyek di <https://supabase.com>, pilih wilayah Singapore.
2. Buka SQL Editor dan jalankan:

```sql
create table public.cadangan (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  isi jsonb not null check (pg_column_size(isi) < 1000000),
  diperbarui timestamptz not null default now()
);

alter table public.cadangan enable row level security;
revoke all on public.cadangan from anon;
grant select, insert, update, delete on public.cadangan to authenticated;

create policy "hanya pemiliknya" on public.cadangan
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
```

Satu pengguna punya satu baris berisi cadangan yang formatnya sama dengan Simpan cadangan. Aturan di atas membuat
pengguna lain tidak bisa membaca atau mengubahnya.

3. Di aplikasi hanya boleh ada Project URL dan **publishable key**. Secret key atau service role key tidak boleh masuk
   ke aplikasi, karena isi aplikasi bisa dibuka siapa saja.

Begitu ada login, kewajibannya bertambah:

- Tombol hapus akun di aplikasi **dan** halaman web untuk meminta penghapusan
- Kebijakan privasi dan Data safety diperbarui (email, hafalan, dan catatan kini dikumpulkan)
- Akun uji untuk peninjau Google

Kode aplikasinya belum memakai Supabase.

## Sumber

- [Pendaftaran Play Console](https://support.google.com/googleplay/android-developer/answer/6112435)
- [Jenis akun dan data yang diminta](https://support.google.com/googleplay/android-developer/answer/13628312)
- [Tes tertutup 12 penguji](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Target API](https://support.google.com/googleplay/android-developer/answer/11926878)
- [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469)
- [Data pengguna dan kebijakan privasi](https://support.google.com/googleplay/android-developer/answer/10144311)
- [Foreground service](https://support.google.com/googleplay/android-developer/answer/13392821)
- [Aturan Families](https://support.google.com/googleplay/android-developer/answer/9893335)
- [Unggah pertama dengan Expo](https://docs.expo.dev/submit/android-manual/)
- [Harga Expo](https://expo.dev/pricing)
- [Harga Supabase](https://supabase.com/pricing)
- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Pencadangan otomatis Android](https://developer.android.com/identity/data/autobackup)
