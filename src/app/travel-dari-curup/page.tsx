import type { Metadata } from 'next';
import Link from 'next/link';
import ArticleLayout from '@/components/ArticleLayout';
import { SiloAnswer, SiloCta, SiloJsonLd, SiloRelated } from '@/components/SiloBlocks';
import { getRouteById } from '@/lib/routes';
import { HUB, SITE, TUJUAN_CURUP } from '@/lib/curup-silo';

const title = 'Travel dari Curup – Muko Muko, Manna, Kaur & Pekanbaru';
const description = 'Daftar jadwal dan tarif travel dari Curup ke Muko Muko, Manna, Kaur, dan Pekanbaru. Pesan online di Travel Bengkulu.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: SITE + HUB },
  openGraph: { title, description, url: SITE + HUB, images: ['/og-image.png'] },
};

export default function Page() {
  return (
    <ArticleLayout
      title="Travel dari Curup"
      description="Pilih tujuan, cek jam berangkat dan tarifnya, lalu pesan kursi secara online."
      breadcrumbs={[{ label: 'Travel Bengkulu', href: '/travel-bengkulu' }, { label: 'Travel dari Curup' }]}
    >
      <SiloJsonLd
        crumbs={[
          { name: 'Home', href: SITE },
          { name: 'Travel Bengkulu', href: `${SITE}/travel-bengkulu` },
          { name: 'Travel dari Curup', href: SITE + HUB },
        ]}
      />
      <SiloAnswer>
        Dari Curup tersedia travel ke Muko Muko, Manna, Kaur, dan Pekanbaru dengan mobil random.
      </SiloAnswer>
      <h2>Jadwal dan Tarif</h2>
      <div className="overflow-x-auto">
        <table>
          <thead><tr><th>Tujuan</th><th>Jadwal</th><th>Tarif</th></tr></thead>
          <tbody>
            {TUJUAN_CURUP.map(t => (
              <tr key={t.slug}>
                <td><Link href={t.slug}>Curup–{t.nama}</Link></td>
                <td>{t.jadwal}</td>
                <td>Rp {getRouteById(t.routeId)!.price.toLocaleString('id-ID')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {TUJUAN_CURUP.map(t => (
        <section key={t.slug}>
          <h2>Curup ke {t.nama}</h2>
          <p>{t.intro} <Link href={t.slug}>Lihat detail Curup–{t.nama}</Link>.</p>
        </section>
      ))}
      <SiloCta text="Sudah tahu tujuannya?" href="/pesan" />
      <SiloRelated
        links={[
          { href: '/travel-curup-bengkulu', label: 'Travel Curup–Bengkulu' },
          { href: '/travel-curup-padang', label: 'Travel Curup–Padang' },
          { href: '/travel-curup-bandung', label: 'Travel Curup–Bandung' },
          { href: '/hotel-di-curup', label: 'Hotel di Curup' },
          { href: '/makanan-khas-curup', label: 'Makanan Khas Curup' },
        ]}
      />
    </ArticleLayout>
  );
}
