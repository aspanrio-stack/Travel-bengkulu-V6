import type { Metadata } from 'next';
import Link from 'next/link';
import ArticleLayout from '@/components/ArticleLayout';
import { SiloAnswer, SiloCta, SiloFaq, SiloJsonLd, SiloRelated } from '@/components/SiloBlocks';
import { getRouteById } from '@/lib/routes';
import { HUB, SITE, TUJUAN_CURUP } from '@/lib/curup-silo';

const rp = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;
const data = (slug: string) => {
  const t = TUJUAN_CURUP.find(x => x.slug === slug)!;
  return { t, harga: rp(getRouteById(t.routeId)!.price) };
};

export function curupMetadata(slug: string): Metadata {
  const { t, harga } = data(slug);
  const title = `Travel Curup ${t.nama} – Jadwal & Tarif ${harga}`;
  const description = `Travel Curup ke ${t.nama} ${harga}/orang. ${t.jadwal}. Mobil random. Pesan online di Travel Bengkulu.`;
  return { title, description, alternates: { canonical: SITE + slug }, openGraph: { title, description, url: SITE + slug, images: ['/og-image.png'] } };
}

export default function CurupRoutePage({ slug }: { slug: string }) {
  const { t, harga } = data(slug);
  const pesan = `/pesan?rute=${t.routeId}`;
  const faq: [string, string][] = [
    [`Berapa ongkos travel Curup ke ${t.nama}?`, `Tarifnya ${harga} per orang.`],
    t.faq,
    ['Mobil apa yang dipakai?', 'Rute ini memakai mobil random, jenisnya menyesuaikan armada yang tersedia pada jam keberangkatan.'],
  ];
  const lain = TUJUAN_CURUP.map(x => ({ href: x.slug, label: `Travel Curup–${x.nama}` }));
  return (
    <ArticleLayout
      title={`Travel Curup ${t.nama}`}
      description={t.intro}
      breadcrumbs={[{ label: 'Travel Bengkulu', href: '/travel-bengkulu' }, { label: 'Travel dari Curup', href: HUB }, { label: `Curup–${t.nama}` }]}
      price={harga}
    >
      <SiloJsonLd
        faq={faq}
        crumbs={[
          { name: 'Home', href: SITE },
          { name: 'Travel Bengkulu', href: `${SITE}/travel-bengkulu` },
          { name: 'Travel dari Curup', href: SITE + HUB },
          { name: `Curup–${t.nama}`, href: SITE + slug },
        ]}
      />
      <SiloAnswer>
        Travel Curup–{t.nama} bertarif <strong>{harga} per orang</strong>. Jadwal: <strong>{t.jadwal}</strong>. Armada: mobil random.
      </SiloAnswer>
      <h2>Jadwal dan Tarif Curup–{t.nama}</h2>
      <table>
        <tbody>
          <tr><td>Asal</td><td>Curup, Rejang Lebong</td></tr>
          <tr><td>Tujuan</td><td>{t.wilayah}</td></tr>
          <tr><td>Jadwal</td><td>{t.jadwal}</td></tr>
          <tr><td>Tarif</td><td><strong>{harga}/orang</strong></td></tr>
          <tr><td>Armada</td><td>Mobil random</td></tr>
          <tr><td>Waktu tempuh</td><td>Dikonfirmasi admin</td></tr>
        </tbody>
      </table>
      <SiloCta text={`Pesan kursi Curup–${t.nama}`} href={pesan} />
      <h2>Cocok untuk Siapa?</h2>
      <ul>{t.cocok.map(c => <li key={c}>{c}</li>)}</ul>
      <h2>{t.tips[0]}</h2>
      <p>{t.tips[1]}</p>
      <h2>Cara Memesan</h2>
      <ol>
        <li>Buka <Link href={pesan}>form pemesanan Curup–{t.nama}</Link>.</li>
        <li>Pilih tanggal dan jam, lalu isi jumlah penumpang serta alamat jemput dan antar.</li>
        <li>Konfirmasi pesanan dan tunggu jawaban admin.</li>
      </ol>
      <SiloFaq title={`Pertanyaan Seputar Curup–${t.nama}`} faq={faq} />
      <SiloRelated
        exclude={slug}
        links={[{ href: HUB, label: 'Semua rute travel dari Curup' }, ...lain, { href: '/travel-curup-bengkulu', label: 'Travel Curup–Bengkulu' }]}
      />
    </ArticleLayout>
  );
}
