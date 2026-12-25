/** Kwitansi ber-QR: disimpan di Supabase (supabase/kwitansi.sql), retensi 6 bulan. */
import { randomBytes } from 'crypto';
import { getSupabaseAdmin } from './supabase/admin';
import { isValidTokenFormat, SITE_URL } from './tickets';

export const KWITANSI_RETENTION_MONTHS = 6;

export interface KwitansiRecord {
  nomor: string;
  unique_token: string;
  perusahaan: string;
  nama: string;
  items: { label: string; jumlah: number }[];
  total: number;
  pembayaran: string;
  tanggal: string;
  expires_at: string;
}

export const buildKwitansiUrl = (token: string) => `${SITE_URL}/verify/kwitansi?token=${encodeURIComponent(token)}`;

/**
 * Simpan kwitansi dan kembalikan URL verifikasinya. Nomor yang sama dengan isi yang sama
 * memakai token lama; isi berbeda ditolak agar QR lama tidak berubah arti.
 */
export async function issueKwitansi(data: Omit<KwitansiRecord, 'unique_token' | 'expires_at'>): Promise<string> {
  const sb = getSupabaseAdmin();
  if (!sb) throw new Error('Supabase belum dikonfigurasi, QR tanda tangan tidak bisa dibuat');

  const expires = new Date();
  expires.setMonth(expires.getMonth() + KWITANSI_RETENTION_MONTHS);
  const token = randomBytes(24).toString('base64url');

  const ins = await sb.from('kwitansi').insert({ ...data, unique_token: token, expires_at: expires.toISOString() });
  if (!ins.error) return buildKwitansiUrl(token);

  if (ins.error.code === '23505') {
    const { data: lama } = await sb.from('kwitansi').select('*').eq('nomor', data.nomor).single();
    const r = lama as KwitansiRecord | null;
    const sama = r && r.nama === data.nama && Number(r.total) === data.total && r.tanggal === data.tanggal
      && r.perusahaan === data.perusahaan && r.pembayaran === data.pembayaran;
    if (sama) return buildKwitansiUrl(r.unique_token);
    throw new Error('Nomor kwitansi sudah dipakai, klik tombol generate ulang nomor');
  }
  console.error('[KWITANSI] Gagal simpan:', ins.error);
  throw new Error('Gagal menyimpan kwitansi. Pastikan supabase/kwitansi.sql sudah dijalankan');
}

export async function getKwitansiByToken(token: string): Promise<KwitansiRecord | null | 'unavailable'> {
  if (!isValidTokenFormat(token)) return null;
  const sb = getSupabaseAdmin();
  if (!sb) return 'unavailable';
  const { data, error } = await sb.from('kwitansi').select('*').eq('unique_token', token).maybeSingle();
  if (error) return 'unavailable';
  const r = data as KwitansiRecord | null;
  return r && new Date(r.expires_at).getTime() > Date.now() ? r : null;
}

export async function purgeExpiredKwitansi(): Promise<number> {
  const sb = getSupabaseAdmin();
  if (!sb) return 0;
  const { data, error } = await sb.from('kwitansi').delete().lt('expires_at', new Date().toISOString()).select('nomor');
  if (error) throw error;
  return data?.length ?? 0;
}
