import { Resend } from 'resend';
import { PPN_PERSEN, rupiah, tanggalWib } from './billingShared';
import type { Invoice } from './billing';

export const DEVELOPER_EMAIL = process.env.DEVELOPER_EMAIL || 'aspan.rio@gmail.com';

/** Beri tahu developer bahwa klien menekan "Saya sudah bayar". Tidak pernah melempar error. */
export async function emailKlaimBayar(i: Invoice): Promise<{ ok: true; id?: string } | { ok: false; error: string }> {
  if (!process.env.RESEND_API_KEY) return { ok: false, error: 'RESEND_API_KEY belum diatur' };
  const baris = [
    ['Layanan', 'Perpanjangan domain 1 tahun (Bengkulu Travel)'],
    ['Tarif', rupiah(i.subtotal)],
    [`PPN ${PPN_PERSEN}%`, rupiah(i.ppn)],
    ['Total', rupiah(i.amount)],
    ['Waktu lapor bayar', tanggalWib(i.claimedAt!)],
    ['ID tagihan', i.id],
  ];
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://bengkulutravel.com';
  try {
    const { data, error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.EMAIL_FROM || 'noreply@bengkulutravel.com',
      to: [DEVELOPER_EMAIL],
      subject: `Bengkulu Travel: konfirmasi pembayaran ${rupiah(i.amount)}`,
      text: `Klien menekan "Saya sudah bayar".\n\n${baris.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nCek mutasi, lalu konfirmasi di ${base}/developer`,
    });
    return error ? { ok: false, error: error.message } : { ok: true, id: data?.id };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Gagal terhubung ke Resend' };
  }
}
