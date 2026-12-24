import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { isAdmin } from '@/lib/auth';
import { ambilPesan } from '@/lib/inbox';
import { tanggalWib } from '@/lib/billingShared';
import TandaiDibaca from './TandaiDibaca';

export const metadata: Metadata = { title: 'Pesan Developer', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect('/admin/login');
  const { id } = await params;
  const p = await ambilPesan(id);
  if (!p) notFound();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-700 px-4 py-8">
      <TandaiDibaca id={p.id} />
      <article className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl p-6">
        <Link href="/admin" className="text-sm text-sky-600">← Kembali ke dasbor</Link>
        <h1 className="text-xl font-bold text-slate-800 mt-4 wrap-break-word">{p.judul}</h1>
        <p className="text-xs text-slate-500 mt-1">Dari developer · {tanggalWib(p.createdAt)}{p.updatedAt && ` · diubah ${tanggalWib(p.updatedAt)}`}</p>
        <p className="mt-4 text-sm leading-relaxed whitespace-pre-wrap wrap-break-word">{p.isi}</p>
      </article>
    </div>
  );
}
