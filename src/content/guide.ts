/**
 * Panduan pemakaian. Satu sumber untuk layar Panduan dan berkas PANDUAN.md
 * (jalankan `yarn docs` setelah mengubahnya). Jangan mengimpor apa pun di
 * sini, karena berkas ini juga dibaca langsung oleh Node.
 */
export interface GuideTopic {
  readonly title: string;
  /** Kegunaannya dalam satu kalimat. */
  readonly use: string;
  readonly steps: readonly string[];
  readonly note?: string;
  /** Layar yang dibuka tombol "Buka". */
  readonly href?: string;
}

export interface GuideChapter {
  readonly title: string;
  readonly topics: readonly GuideTopic[];
}

export const GUIDE: readonly GuideChapter[] = [
  {
    title: 'Mulai dari sini',
    topics: [
      {
        title: 'Tiga hal yang perlu diatur dulu',
        use: 'Supaya aplikasi langsung sesuai dengan kebutuhanmu.',
        steps: [
          'Pilih kota di menu Ibadah agar waktu shalat dan kiblat muncul.',
          'Tulis hafalanmu di Bacaan shalat.',
          'Buka satu surah, sentuh tombol Aa, lalu pilih ukuran huruf yang nyaman.',
        ],
        href: '/ibadah/lokasi',
      },
      {
        title: 'Mengenal lima menu bawah',
        use: 'Semua fitur bisa dicapai dari sini.',
        steps: [
          'Beranda: waktu shalat, lanjut membaca, dan tugas hari ini.',
          "Al-Qur'an: daftar surah, juz, dan halaman.",
          'Hafalan: setoran, murojaah, dan peta hafalan.',
          'Belajar: makhraj, sifat huruf, tahsin, dan tajwid.',
          'Ibadah: jadwal shalat, bacaan shalat, kiblat, doa, dan tasbih.',
        ],
      },
    ],
  },
  {
    title: "Membaca Al-Qur'an",
    topics: [
      {
        title: 'Membuka surah, ayat, atau halaman',
        use: 'Langsung ke bacaan yang dicari.',
        steps: [
          "Buka menu Al-Qur'an, lalu pilih Surah, Juz, atau Halaman.",
          'Atau ketik di kolom cari: "yasin", "2:255", atau "hal 50".',
          'Di dalam surah, sentuh ikon buku di kanan atas untuk berpindah ke tampilan halaman mushaf.',
        ],
        href: '/quran',
      },
      {
        title: 'Terjemahan, Latin, warna tajwid, dan ukuran huruf',
        use: 'Menyesuaikan tampilan bacaan.',
        steps: [
          'Di layar bacaan, sentuh tombol Aa di kanan atas.',
          'Pilih ukuran huruf Arab dan ukuran arti.',
          'Nyalakan atau matikan Terjemahan, Cara baca Latin, dan Warna tajwid.',
          'Arti setiap warna dan tanda waqaf ada di bagian bawah lembar itu.',
        ],
      },
      {
        title: 'Menandai terakhir dibaca',
        use: 'Seperti pita pada mushaf, supaya tidak lupa sampai mana.',
        steps: [
          'Sentuh titik tiga di samping ayat, lalu pilih Terakhir dibaca.',
          'Untuk melanjutkan, sentuh kartu paling atas di Beranda.',
        ],
        note: 'Posisi terakhir dibuka juga tercatat sendiri, walaupun kamu lupa menandai.',
      },
      {
        title: 'Menyimpan ayat dan menulis catatan',
        use: 'Mengumpulkan ayat favorit dan pelajaran darinya.',
        steps: [
          'Sentuh ikon pita di samping ayat untuk menyimpannya.',
          'Untuk catatan, sentuh titik tiga, pilih Catatan, lalu tulis. Catatan tersimpan sendiri.',
          'Semuanya terkumpul di menu Simpanan pada Beranda.',
        ],
        href: '/simpanan',
      },
      {
        title: 'Arti per kata, tafsir, dan hukum tajwid satu ayat',
        use: 'Memahami ayat lebih dalam.',
        steps: [
          'Sentuh titik tiga di samping ayat. Pada tampilan halaman mushaf, sentuh langsung ayatnya.',
          'Pilih Per kata, Tafsir, atau Tajwid.',
          'Sentuh sebuah kata untuk mendengar bunyinya.',
          'Sentuh nama hukum tajwid untuk membuka pelajarannya.',
        ],
        note: 'Arti per kata butuh internet saat pertama dibuka, lalu tersimpan di perangkat.',
      },
      {
        title: 'Menyalin dan membagikan ayat',
        use: 'Mengirim ayat ke keluarga atau status.',
        steps: [
          'Sentuh titik tiga di samping ayat.',
          'Pilih Salin, Bagikan teks, atau Bagikan gambar.',
          'Untuk gambar, pilih suasana langitnya dulu, lalu sentuh Bagikan.',
        ],
        note: 'Bagikan gambar hanya tersedia di ponsel.',
      },
      {
        title: 'Mencari ayat dari artinya',
        use: 'Menemukan ayat tentang suatu tema.',
        steps: [
          'Di Beranda, sentuh Cari ayat.',
          'Ketik kata seperti "sabar" atau "orang tua". Kata berimbuhan ikut ditemukan.',
          'Sentuh hasilnya untuk membuka ayatnya.',
        ],
        href: '/cari',
      },
      {
        title: 'Rencana khatam',
        use: 'Khatam tepat waktu dengan porsi harian.',
        steps: [
          'Di Beranda, sentuh Khatam, pilih lamanya, lalu sentuh Mulai khatam.',
          'Setiap hari, baca halaman yang ditampilkan.',
          'Sentuh Sudah dibaca. Bila tertinggal, sisanya dibagi rata otomatis.',
        ],
        href: '/khatam',
      },
    ],
  },
  {
    title: 'Mendengarkan murattal',
    topics: [
      {
        title: 'Memutar dan mengulang ayat',
        use: 'Menghafal dengan mendengar berulang.',
        steps: [
          'Sentuh ikon putar di samping ayat, atau Dengarkan di atas surah.',
          'Pada bilah pemutar, sentuh ikon ulang.',
          'Pilih berapa kali tiap ayat diulang: sampai 40 kali atau terus-menerus.',
          'Di lembar yang sama ada ulangan satu surah atau halaman, kecepatan, dan pilihan qori.',
        ],
      },
      {
        title: 'Berhenti otomatis dan lanjut otomatis',
        use: 'Mendengarkan sebelum tidur, atau menyambung ke surah berikutnya.',
        steps: [
          'Saat murattal diputar, sentuh ikon ulang pada bilah pemutar.',
          'Pilih 15 menit, 30 menit, atau 1 jam. Bacaan berhenti di akhir ayat.',
          'Nyalakan Lanjut otomatis bila ingin menyambung ke surah berikutnya.',
        ],
      },
      {
        title: 'Mengunduh untuk didengar tanpa internet',
        use: 'Hemat kuota.',
        steps: [
          'Pilih qori di Pengaturan.',
          'Buka surahnya, lalu sentuh ikon awan. Tunggu sampai berubah hijau.',
        ],
        note: 'Hanya tersedia di ponsel, dan berlaku untuk qori yang sedang dipilih.',
      },
    ],
  },
  {
    title: 'Hafalan',
    topics: [
      {
        title: 'Menyetorkan hafalan dengan suara',
        use: 'Aplikasi menyimak dan mengingatkan saat ada kata yang salah atau terlewat.',
        steps: [
          'Buka Hafalan, lalu Tambah hafalan baru.',
          'Pilih surah dan ayatnya. Dengarkan dulu berulang bila perlu.',
          'Sentuh Mulai, tekan mikrofon, lalu bacalah.',
          'Kata terbuka saat dibaca benar. Bila salah, kata yang benar dibacakan, lalu ulangi dari situ.',
          'Kalau lupa, sentuh Buka kata. Setelah selesai, lihat kata yang perlu diulang.',
        ],
        note: 'Yang diperiksa adalah katanya. Makhraj dan panjang pendek tetap perlu disetorkan kepada guru.',
        href: '/hafalan/atur',
      },
      {
        title: 'Murojaah terjadwal',
        use: 'Hafalan diulang pada waktu yang pas sebelum lupa.',
        steps: [
          'Setiap ayat yang disetorkan otomatis masuk jadwal.',
          'Buka Beranda atau Hafalan untuk melihat yang perlu diulang hari ini.',
          'Yang lancar diulang makin jarang, yang salah diulang besok.',
          'Di Pengaturan, pilih jam Pengingat murojaah.',
        ],
        href: '/hafalan',
      },
      {
        title: 'Kuis hafalan',
        use: 'Menguji hafalan dengan cara yang menyenangkan.',
        steps: [
          'Di Beranda, sentuh Kuis.',
          'Pilih cakupan surah, lalu kuis campuran atau satu jenis soal.',
          'Sambung dengan suara berarti kamu membaca dan aplikasi yang menyimak.',
        ],
        href: '/kuis',
      },
    ],
  },
  {
    title: 'Ibadah harian',
    topics: [
      {
        title: 'Bacaan shalat dari hafalan sendiri',
        use: 'Saran surah untuk tiap shalat, bergantian supaya seluruh hafalan terulang.',
        steps: [
          'Di Beranda, sentuh Bacaan shalat.',
          'Pada Tambah hafalan, pilih Dari surah dan Sampai surah, lalu Simpan. Boleh beberapa kali.',
          'Lihat surah untuk rakaat pertama dan kedua di setiap waktu shalat.',
          'Kurang cocok? Sentuh Ganti bacaan.',
          'Nyalakan Ingatkan bacaan tiap waktu shalat agar sarannya datang sebagai pemberitahuan.',
        ],
        note: 'Pengingat butuh kota yang sudah dipilih. Buka aplikasi setidaknya sekali dalam 12 hari agar jadwalnya diperpanjang.',
        href: '/ibadah/bacaan',
      },
      {
        title: 'Waktu shalat dan pengingatnya',
        use: 'Jadwal lima waktu, imsak, dan terbit tanpa internet.',
        steps: [
          'Buka Ibadah, lalu Pilih kota, atau Pakai lokasi perangkat.',
          'Nyalakan Ingatkan saat masuk waktu.',
        ],
        note: 'Bisa selisih 1 sampai 2 menit. Utamakan adzan masjid setempat.',
        href: '/ibadah',
      },
      {
        title: 'Arah kiblat',
        use: 'Menemukan arah shalat di tempat baru.',
        steps: [
          'Buka Ibadah, lalu Arah kiblat.',
          'Pegang ponsel mendatar dan jauhkan dari logam.',
          'Putar badan sampai muncul tulisan Sudah menghadap kiblat.',
        ],
        href: '/ibadah/kiblat',
      },
      {
        title: 'Doa dan dzikir',
        use: "Dzikir pagi, petang, setelah shalat, dan doa sehari-hari dari Al-Qur'an dan hadits.",
        steps: [
          'Buka Ibadah, lalu pilih kumpulannya.',
          'Sentuh tombol hitung setiap selesai membaca. Hitungan dimulai lagi besok.',
          'Sumber haditsnya tertulis di setiap doa.',
        ],
        href: '/doa/pagi',
      },
      {
        title: 'Tasbih',
        use: 'Menghitung dzikir tanpa melihat layar.',
        steps: [
          'Buka Ibadah, lalu Tasbih.',
          'Pilih 33, 100, atau Bebas.',
          'Sentuh lingkaran besar untuk menghitung.',
        ],
        href: '/ibadah/tasbih',
      },
    ],
  },
  {
    title: 'Belajar tajwid',
    topics: [
      {
        title: 'Makhraj, sifat huruf, tahsin, dan tajwid',
        use: 'Memperbaiki bacaan dari dasar.',
        steps: [
          'Buka menu Belajar.',
          'Pemula sebaiknya mulai dari langkah tahsin secara berurutan.',
          'Sentuh contoh mana pun untuk mendengar bunyinya dari qori.',
          'Sentuh tombol selesai di akhir pelajaran agar kemajuanmu tercatat.',
        ],
        href: '/belajar',
      },
    ],
  },
  {
    title: 'Pengaturan dan data',
    topics: [
      {
        title: 'Tema dan kalender',
        use: 'Membuat aplikasi nyaman dipakai siang dan malam.',
        steps: [
          'Di Beranda, sentuh ikon roda gigi.',
          'Pilih tema Terang, Malam, atau Hitam pekat.',
          'Bila tanggal Hijriah berbeda dengan sidang isbat, majukan atau mundurkan satu hari.',
        ],
        href: '/pengaturan',
      },
      {
        title: 'Memindahkan data ke ponsel baru',
        use: 'Hafalan, catatan, dan ayat tersimpan tidak hilang.',
        steps: [
          'Di Pengaturan, sentuh Simpan cadangan, lalu kirim berkasnya ke tempat yang aman.',
          'Di ponsel baru, buka Pengaturan, lalu Pulihkan dari berkas.',
        ],
        note: 'Data hanya ada di perangkatmu. Tanpa cadangan, menghapus aplikasi berarti menghapus datanya. Murattal yang diunduh tidak ikut dan perlu diunduh lagi.',
      },
    ],
  },
];
