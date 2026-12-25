import { MetadataRoute } from 'next';
import { hiaceUrl, type HiaceKey } from '@/lib/hiace-images';

// Halaman Hiace (Bandung + Padang) → foto untuk image sitemap
const GAMBAR_HIACE: Record<string, HiaceKey> = {
  'travel-bengkulu-bandung': 'bandung-kapal',
  'travel-curup-bandung': 'bandung-kapal',
  'travel-bandung-curup': 'bandung-malam',
  'travel-bandung-bengkulu': 'bandung-malam',
  'ongkos-travel-bengkulu-bandung': 'bandung-kapal',
  'jadwal-travel-bengkulu-bandung': 'bandung-kapal',
  'bengkulu-bandung-berapa-jam': 'bandung-malam',
  'bus-bengkulu-bandung': 'bandung-malam',
  'travel-bengkulu-padang': 'padang-samping',
  'travel-curup-padang': 'padang-samping',
  'travel-padang-bengkulu': 'padang-depan',
  'travel-padang-curup': 'padang-depan',
  'jadwal-travel-bengkulu-padang': 'padang-samping',
  'ongkos-travel-bengkulu-padang': 'padang-depan',
};

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://bengkulutravel.com';
  const lastModified = new Date();

  const entries: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified, changeFrequency: 'weekly', priority: 1 },
    // Halaman layanan utama
    { url: `${baseUrl}/travel-bengkulu`, lastModified, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/travel-bengkulu-palembang`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/travel-palembang-bengkulu`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/travel-bengkulu-jambi`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/travel-jambi-bengkulu`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/travel-bengkulu-curup`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/travel-curup-bengkulu`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/travel-curup-bandung`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/travel-bandung-curup`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/travel-bandung-bengkulu`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/travel-bengkulu-bandung`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/travel-bengkulu-padang`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/travel-padang-bengkulu`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/travel-curup-padang`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/travel-padang-curup`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/jadwal-travel-bengkulu-padang`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/ongkos-travel-bengkulu-padang`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/jadwal-travel-bengkulu-bandung`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/ongkos-travel-bengkulu-bandung`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/bengkulu-bandung-berapa-jam`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/bus-bengkulu-bandung`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/travel-bengkulu-lampung`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/travel-lampung-bengkulu`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/travel-bengkulu-lebong`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/travel-lebong-bengkulu`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/travel-dari-curup`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/travel-curup-mukomuko`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/travel-curup-manna`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/travel-curup-pekanbaru`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/travel-curup-kaur`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/rental-mobil-curup`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/antar-jemput-bandara-curup`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/travel-curup-bandara-bengkulu`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/kirim-paket-bengkulu-palembang`, lastModified, changeFrequency: 'monthly', priority: 0.7 },

    // Halaman "berapa jam" — keyword volume tinggi
    { url: `${baseUrl}/bengkulu-ke-palembang-berapa-jam`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/bengkulu-ke-jambi-berapa-jam`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/jambi-bengkulu-berapa-jam`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/jambi-bengkulu-berapa-jam-naik-mobil`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/bengkulu-lebong-berapa-jam`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/berapa-jam-lampung-bengkulu`, lastModified, changeFrequency: 'monthly', priority: 0.8 },

    // Artikel informatif
    { url: `${baseUrl}/jarak-jambi-bengkulu`, lastModified, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/jarak-bengkulu-lebong`, lastModified, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/bengkulu-lebong-lewat-mana`, lastModified, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/ongkos-travel-bengkulu-2026`, lastModified, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/tempat-wisata-bengkulu`, lastModified, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/wisata-pantai-panjang-bengkulu`, lastModified, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/lampung-bengkulu-lewat-mana`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/ongkos-travel-bengkulu-lampung`, lastModified, changeFrequency: 'monthly', priority: 0.8 },

    // Artikel Hotel
    { url: `${baseUrl}/daftar-hotel-di-bengkulu`, lastModified, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/hotel-di-kota-bengkulu`, lastModified, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/hotel-di-curup`, lastModified, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/hotel-syariah-di-curup`, lastModified, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/hotel-di-lebong`, lastModified, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/hotel-syariah-di-lebong`, lastModified, changeFrequency: 'monthly', priority: 0.6 },

    // Artikel Kuliner
    { url: `${baseUrl}/makanan-khas-bengkulu`, lastModified, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/makanan-khas-kota-bengkulu`, lastModified, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/makanan-khas-curup`, lastModified, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/makanan-khas-lebong`, lastModified, changeFrequency: 'monthly', priority: 0.6 },
  ];

  return entries.map((e) => {
    const k = GAMBAR_HIACE[e.url.replace(`${baseUrl}/`, '')];
    return k ? { ...e, images: [hiaceUrl(k, '16x9')] } : e;
  });
}
