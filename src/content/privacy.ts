/**
 * Kebijakan privasi. Satu sumber untuk layar di aplikasi dan halaman web yang
 * diminta Google Play (jalankan `yarn docs` setelah mengubahnya). Jangan
 * mengimpor apa pun di sini, karena berkas ini juga dibaca langsung oleh Node.
 */
export interface PrivacySection {
  readonly title: string;
  readonly body: readonly string[];
}

export const PRIVACY_UPDATED = '24 Desember 2026';

export const PRIVACY: readonly PrivacySection[] = [
  {
    title: 'Ringkasnya',
    body: [
      'Tasnie Quran tidak punya akun, tidak punya server sendiri, tidak memasang iklan, dan tidak memakai pelacak. Kami tidak menerima data pribadi dari aplikasi ini.',
    ],
  },
  {
    title: 'Data yang disimpan di perangkat',
    body: [
      'Hafalan, catatan, ayat tersimpan, tanda terakhir dibaca, jadwal bacaan shalat, dan pengaturan disimpan di perangkatmu.',
      'Bila pencadangan perangkat menyala, Android atau iOS dapat menyalin data itu ke akun Google atau iCloud milikmu sendiri. Kami tidak bisa membukanya. Kamu dapat mematikannya di pengaturan perangkat.',
    ],
  },
  {
    title: 'Mikrofon dan suara',
    body: [
      'Mikrofon hanya dipakai saat kamu menyalakan fitur menyimak hafalan. Suaramu diteruskan ke pengenal suara di perangkat, misalnya milik Google atau Apple, untuk diubah menjadi teks. Penyedia itu dapat memprosesnya di server mereka menurut kebijakan privasi mereka.',
      'Tasnie Quran hanya memakai teks hasilnya untuk mencocokkan bacaan. Rekaman suaramu tidak kami simpan.',
    ],
  },
  {
    title: 'Lokasi',
    body: [
      'Lokasi dipakai di perangkat untuk menghitung waktu shalat dan arah kiblat, dan tidak dikirim ke mana pun. Kamu bisa memilih kota sendiri tanpa memberi izin lokasi.',
    ],
  },
  {
    title: 'Layanan yang dihubungi',
    body: [
      'Murattal diambil dari everyayah.com. Audio dan arti per kata diambil dari layanan Quran.com. Seperti saat membuka situs web, layanan itu menerima alamat IP dan mengetahui berkas yang diminta. Tidak ada nama, hafalan, atau catatanmu yang ikut dikirim.',
    ],
  },
  {
    title: 'Pemberitahuan',
    body: ['Pengingat shalat dan murojaah dibuat di perangkat, tanpa server.'],
  },
  {
    title: 'Menghapus data',
    body: [
      'Hapus data aplikasi lewat pengaturan perangkat, atau hapus aplikasinya. Salinan di akun Google atau iCloud dihapus dari pengaturan akun itu. Berkas cadangan yang pernah kamu simpan sendiri perlu dihapus sendiri.',
    ],
  },
  {
    title: 'Pertanyaan',
    body: [
      'Hubungi pengembang lewat alamat email yang tercantum di halaman Tasnie Quran di Google Play. Bila kebijakan ini berubah, tanggal di bagian atas ikut diperbarui.',
    ],
  },
];
