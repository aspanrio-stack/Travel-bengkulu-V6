// Silo "Travel dari Curup": satu halaman pilar + satu halaman per tujuan.
// Harga & jam diambil dari routes.ts agar tidak berbeda dengan form pemesanan.
export const SITE = 'https://bengkulutravel.com';
export const HUB = '/travel-dari-curup';

export interface TujuanCurup {
  slug: string;
  routeId: string;
  nama: string;
  wilayah: string;
  jadwal: string;
  intro: string;
  cocok: string[];
  tips: [string, string];
  faq: [string, string];
}

export const TUJUAN_CURUP: TujuanCurup[] = [
  {
    slug: '/travel-curup-mukomuko', routeId: 'crp-mkm', nama: 'Muko Muko',
    wilayah: 'Kabupaten Mukomuko, Provinsi Bengkulu',
    jadwal: 'Setiap hari pukul 08.00, 10.00, dan 12.00 WIB',
    intro: 'Perjalanan dari Curup menuju Mukomuko, kabupaten di ujung utara Provinsi Bengkulu, dengan tiga pilihan jam berangkat di pagi sampai siang hari.',
    cocok: ['Pulang kampung ke Mukomuko', 'Urusan kerja atau dinas di Mukomuko', 'Mengunjungi keluarga di wilayah utara Bengkulu'],
    tips: ['Pilih jam paling pagi bila ada urusan di hari yang sama', 'Pukul 08.00 memberi waktu paling longgar. Sebutkan nama kecamatan atau desa tujuan saat memesan agar titik antar jelas.'],
    faq: ['Jam berapa travel terakhir dari Curup ke Muko Muko?', 'Keberangkatan terakhir pukul 12.00 WIB. Pilihan lainnya pukul 08.00 dan 10.00 WIB.'],
  },
  {
    slug: '/travel-curup-manna', routeId: 'crp-mna', nama: 'Manna',
    wilayah: 'Manna, ibu kota Kabupaten Bengkulu Selatan',
    jadwal: 'Setiap hari, tiap jam pukul 06.00–14.00 WIB',
    intro: 'Travel dari Curup ke Manna berangkat setiap jam sejak pagi, sehingga jam perjalanan bisa disesuaikan dengan agenda Anda di Bengkulu Selatan.',
    cocok: ['Urusan di pusat pemerintahan Bengkulu Selatan', 'Pelajar, mahasiswa, dan pekerja yang pulang ke Manna', 'Keluarga yang ingin jam berangkat fleksibel'],
    tips: ['Pesan jam yang Anda inginkan lebih awal', 'Jadwal tiap jam memudahkan memilih waktu. Cantumkan alamat lengkap di Manna pada form pemesanan.'],
    faq: ['Apakah bisa berangkat sore dari Curup ke Manna?', 'Jadwal terakhir pukul 14.00 WIB. Keberangkatan dimulai pukul 06.00 WIB.'],
  },
  {
    slug: '/travel-curup-pekanbaru', routeId: 'crp-pku', nama: 'Pekanbaru',
    wilayah: 'Kota Pekanbaru, ibu kota Provinsi Riau',
    jadwal: 'Sekali sehari pukul 14.00 WIB',
    intro: 'Rute antarprovinsi dari Curup ke Pekanbaru dengan satu keberangkatan setiap hari pada siang hari.',
    cocok: ['Merantau atau bekerja di Riau', 'Kuliah di Pekanbaru', 'Kunjungan keluarga lintas provinsi'],
    tips: ['Amankan kursi sejak jauh hari', 'Hanya ada satu jadwal per hari. Siapkan bekal dan obat pribadi karena perjalanannya panjang.'],
    faq: ['Kalau terlewat jam 14.00, apakah ada jadwal lain ke Pekanbaru?', 'Keberangkatan hanya sekali sehari pukul 14.00 WIB, jadi jadwal berikutnya adalah esok hari.'],
  },
  {
    slug: '/travel-curup-kaur', routeId: 'crp-kur', nama: 'Kaur',
    wilayah: 'Kabupaten Kaur, Provinsi Bengkulu',
    jadwal: 'Setiap hari, tiap jam pukul 06.00–14.00 WIB',
    intro: 'Dari Curup ke Kabupaten Kaur di bagian selatan Provinsi Bengkulu, dengan keberangkatan setiap jam dari pagi hingga siang.',
    cocok: ['Pulang kampung ke Bintuhan dan sekitarnya', 'Urusan kerja di Kabupaten Kaur', 'Mengantar keluarga atau pelajar'],
    tips: ['Utamakan berangkat pagi', 'Sebutkan kecamatan tujuan di Kaur (misalnya Bintuhan) saat memesan, lalu konfirmasikan titik antarnya dengan admin.'],
    faq: ['Apakah travel Curup–Kaur berangkat setiap hari?', 'Ya, setiap hari dan tiap jam mulai pukul 06.00 sampai 14.00 WIB.'],
  },
];
