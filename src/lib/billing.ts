import { createHmac, timingSafeEqual, randomUUID } from 'crypto';
import { NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { getRedis } from './orders';
const DAY_MS = 86_400_000;
import { generateQRISDinamis } from './qrisGenerator';
import { emailKlaimBayar } from './billingEmail';
import { BillingState, TARIF_TAHUNAN, PPN, TOTAL, getStatus, isLocked } from './billingShared';

const K = { state: 'bt:billing:state', inv: 'bt:billing:inv:', index: 'bt:billing:invoices', logs: 'bt:billing:logs', qris: 'bt:billing:qris', lock: 'bt:billing:lock' };

export type Invoice = {
  id: string; subtotal: number; ppn: number; amount: number;
  createdAt: string; expiresAt: string; sig: string;
  status: 'DIBUAT' | 'MENUNGGU' | 'LUNAS' | 'DITOLAK';
  claimedAt?: string; decidedAt?: string;
};

export class BillingError extends Error {}

export async function getState(): Promise<BillingState> {
  const raw = await getRedis().get(K.state);
  return { paidUntil: null, override: 'auto', ...(raw ? JSON.parse(raw) : {}) };
}
export const saveState = (s: BillingState) => getRedis().set(K.state, JSON.stringify(s));

export async function log(msg: string) {
  await getRedis().multi().lpush(K.logs, JSON.stringify({ at: new Date().toISOString(), msg })).ltrim(K.logs, 0, 199).exec();
}
export const getLogs = async () => (await getRedis().lrange(K.logs, 0, 49)).map((l) => JSON.parse(l) as { at: string; msg: string });

export async function getInvoices(): Promise<Invoice[]> {
  const ids = await getRedis().zrevrange(K.index, 0, 29);
  if (!ids.length) return [];
  return (await getRedis().mget(ids.map((i) => K.inv + i))).filter(Boolean).map((r) => JSON.parse(r as string));
}

// ── QRIS developer ─────────────────────────────────────────
function crc16(data: string) {
  let c = 0xffff;
  for (let i = 0; i < data.length; i++) {
    c ^= data.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) c = ((c & 0x8000) ? (c << 1) ^ 0x1021 : c << 1) & 0xffff;
  }
  return c.toString(16).toUpperCase().padStart(4, '0');
}
export function isValidStaticQris(q: string) {
  return q.startsWith('000201') && q.includes('010211') && q.includes('5802ID') && crc16(q.slice(0, -4)) === q.slice(-4).toUpperCase();
}
export const getQris = async () => (await getRedis().get(K.qris)) || process.env.DEV_QRIS_STATIC || '';
export async function setQris(q: string) {
  if (!isValidStaticQris(q)) throw new BillingError('Bukan QRIS statis yang valid');
  await getRedis().set(K.qris, q);
  await log('QRIS developer diperbarui');
}

// ── Invoice bertanda tangan (HMAC) ─────────────────────────
function sign(i: Pick<Invoice, 'id' | 'amount' | 'expiresAt'>) {
  const secret = process.env.BILLING_SECRET;
  if (!secret || secret.length < 32) throw new BillingError('BILLING_SECRET belum diatur di server');
  return createHmac('sha256', secret).update([i.id, i.amount, i.expiresAt].join('|')).digest('hex');
}
function verify(i: Invoice, sig: string) {
  const a = Buffer.from(sign(i)), b = Buffer.from(String(sig));
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new BillingError('Data tagihan tidak valid');
}

export async function createInvoice() {
  const qris = await getQris();
  if (!qris) throw new BillingError('QRIS developer belum dipasang. Hubungi developer.');

  // Nominal selalu ditentukan server
  const base = { id: randomUUID(), amount: TOTAL, expiresAt: new Date(Date.now() + DAY_MS).toISOString() };
  const invoice: Invoice = { ...base, subtotal: TARIF_TAHUNAN, ppn: PPN, createdAt: new Date().toISOString(), status: 'DIBUAT', sig: sign(base) };
  await getRedis().multi()
    .set(K.inv + invoice.id, JSON.stringify(invoice), 'EX', 800 * 86400)
    .zadd(K.index, Date.now(), invoice.id).exec();
  const qrDataUrl = await QRCode.toDataURL(generateQRISDinamis(qris, invoice.amount), { errorCorrectionLevel: 'M', margin: 2, width: 320 });
  return { invoice, qrDataUrl };
}

async function loadInvoice(id: string): Promise<Invoice> {
  const raw = await getRedis().get(K.inv + String(id));
  if (!raw) throw new BillingError('Tagihan tidak ditemukan');
  return JSON.parse(raw);
}
const saveInvoice = (i: Invoice) => getRedis().set(K.inv + i.id, JSON.stringify(i), 'KEEPTTL');

/** Kunci sederhana agar konfirmasi ganda tidak memperpanjang dua kali. */
async function withLock<T>(fn: () => Promise<T>) {
  if (!(await getRedis().set(K.lock, '1', 'EX', 15, 'NX'))) throw new BillingError('Sedang diproses, coba lagi');
  try { return await fn(); } finally { await getRedis().del(K.lock); }
}

export async function claimInvoice(id: string, sig: string) {
  const invoice = await withLock(async () => {
    const i = await loadInvoice(id);
    verify(i, sig);
    if (i.status === 'LUNAS' || i.status === 'DITOLAK') throw new BillingError('Tagihan sudah diproses');
    if (i.status === 'MENUNGGU') return i; // klik ulang: hanya mencoba kirim email lagi bila sebelumnya gagal
    if (Date.parse(i.expiresAt) < Date.now()) throw new BillingError('Tagihan kedaluwarsa, buat QR baru');
    const next: Invoice = { ...i, status: 'MENUNGGU', claimedAt: new Date().toISOString() };
    await saveInvoice(next);
    await log(`Klien melaporkan sudah bayar Rp${i.amount} (perpanjangan 1 tahun)`);
    return next;
  });

  // Di luar kunci agar email yang lambat tidak menahan konfirmasi
  const sent = `bt:billing:emailed:${invoice.id}`;
  if (!(await getRedis().set(sent, '1', 'EX', 30 * 86400, 'NX'))) return { emailOk: true };
  const r = await emailKlaimBayar(invoice);
  if (!r.ok) {
    await getRedis().del(sent);
    console.error('[billing-email] gagal:', r.error);
    await log(`Email notifikasi GAGAL: ${r.error}`);
    return { emailOk: false };
  }
  await log(`Email notifikasi terkirim (${r.id ?? '-'})`);
  return { emailOk: true };
}

export const decideInvoice = (id: string, approve: boolean) => withLock(async () => {
  const i = await loadInvoice(id);
  verify(i, i.sig);
  if (i.status === 'LUNAS' || i.status === 'DITOLAK') throw new BillingError('Tagihan sudah diproses');
  const decided = { ...i, decidedAt: new Date().toISOString() };
  if (!approve) {
    await saveInvoice({ ...decided, status: 'DITOLAK' });
    return log(`Pembayaran Rp${i.amount} ditolak`);
  }
  const s = await getState();
  // Sisa masa aktif tidak hangus: 1 tahun ditambahkan dari tanggal berakhir yang lama
  const until = new Date(Math.max(Date.now(), s.paidUntil ? Date.parse(s.paidUntil) : 0));
  until.setUTCFullYear(until.getUTCFullYear() + 1);
  const paidUntil = until.toISOString();
  await getRedis().multi()
    .set(K.state, JSON.stringify({ paidUntil, override: 'auto' }))
    .set(K.inv + i.id, JSON.stringify({ ...decided, status: 'LUNAS' }), 'KEEPTTL')
    .exec();
  await log(`Pembayaran Rp${i.amount} dikonfirmasi, aktif s.d. ${paidUntil}`);
});

export async function billingView() {
  const state = await getState();
  return { state, status: getStatus(state), locked: isLocked(state), invoices: await getInvoices() };
}

/** Penjaga endpoint transaksi. Halaman publik tidak disentuh. */
export async function transaksiTerkunci(): Promise<NextResponse | null> {
  try {
    if (!isLocked(await getState())) return null;
  } catch (e) {
    console.error('[billing] cek kunci gagal:', e);
    return null;
  }
  return NextResponse.json(
    { error: 'Pemesanan online sementara tidak tersedia. Silakan pesan lewat WhatsApp admin.' },
    { status: 403, headers: { 'Cache-Control': 'no-store' } },
  );
}
