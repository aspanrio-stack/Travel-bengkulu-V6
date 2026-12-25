import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { formatRp } from '@/lib/orders';
import { rateLimited } from '@/lib/reviews';
import { getKwitansiByToken, KWITANSI_RETENTION_MONTHS } from '@/lib/kwitansi';

export const metadata: Metadata = { title: 'Verifikasi Kwitansi', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 pb-24 pt-6 md:pt-24">
      <div className="mx-auto max-w-lg space-y-4 px-4">{children}</div>
    </div>
  );
}

const Notice = ({ text }: { text: string }) => (
  <Shell><p className="rounded-2xl bg-white p-6 text-center text-slate-700 shadow-sm">{text}</p></Shell>
);

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const sp = await searchParams;
  const h = await headers();
  const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  if (await rateLimited(`verify:${ip}`, 30, 60)) return <Notice text="Terlalu banyak permintaan. Tunggu sebentar lalu scan ulang." />;

  const k = await getKwitansiByToken(typeof sp.token === 'string' ? sp.token : '');
  if (k === 'unavailable') return <Notice text="Verifikasi sedang tidak tersedia. Coba lagi beberapa saat." />;
  if (!k) return <Notice text={`Kwitansi tidak ditemukan atau sudah melewati masa simpan ${KWITANSI_RETENTION_MONTHS} bulan.`} />;

  const rows: [string, string][] = [
    ['No. Kwitansi', k.nomor],
    ['Penerbit', k.perusahaan === 'kgtransport' ? 'KG Transport' : 'BengkuluTravel.com'],
    ['Diterima dari', k.nama],
    ['Tanggal', k.tanggal],
    ['Pembayaran', k.pembayaran],
    ...k.items.map((i): [string, string] => [i.label, formatRp(i.jumlah)]),
    ['Total', formatRp(Number(k.total))],
  ];

  return (
    <Shell>
      <div className="rounded-2xl bg-emerald-50 p-6 text-center shadow-sm">
        <h1 className="font-display text-3xl font-bold text-emerald-700">KWITANSI RESMI</h1>
        <p className="mt-2 text-sm text-slate-600">Cocokkan data di bawah dengan kwitansi yang Anda pegang.</p>
      </div>
      <dl className="space-y-3 rounded-2xl bg-white p-5 text-sm shadow-sm">
        {rows.map(([label, value], i) => (
          <div key={i} className="flex justify-between gap-4 border-b border-slate-100 pb-2 last:border-0 last:pb-0">
            <dt className="text-slate-500">{label}</dt>
            <dd className="text-right font-semibold text-slate-800">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="px-2 text-center text-xs text-slate-500">
        Data kwitansi kami simpan maksimal {KWITANSI_RETENTION_MONTHS} bulan, lalu dihapus otomatis.
      </p>
    </Shell>
  );
}
