// Masa aktif domain tahunan. Aman diimpor di client (tanpa rahasia).
export const TARIF_TAHUNAN = 250_000;
export const PPN_PERSEN = 15; // ubah di sini bila tarif pajak berubah
export const PPN = Math.round((TARIF_TAHUNAN * PPN_PERSEN) / 100);
export const TOTAL = TARIF_TAHUNAN + PPN;
export const WARN_DAYS = 30;
export const DAY_MS = 86_400_000;

export type BillingState = { paidUntil: string | null; override: 'auto' | 'lock' | 'unlock' };
export type BillingStatus = 'BELUM_DIATUR' | 'AKTIF' | 'MENDEKATI' | 'TERLAMBAT';

export function getStatus(s: BillingState, now = Date.now()): BillingStatus {
  if (!s.paidUntil) return 'BELUM_DIATUR';
  const left = Date.parse(s.paidUntil) - now;
  if (left <= 0) return 'TERLAMBAT';
  return left <= WARN_DAYS * DAY_MS ? 'MENDEKATI' : 'AKTIF';
}
export function isLocked(s: BillingState, now = Date.now()) {
  if (s.override !== 'auto') return s.override === 'lock';
  return getStatus(s, now) === 'TERLAMBAT';
}
export const rupiah = (n: number) => 'Rp' + n.toLocaleString('id-ID');
export const tanggalWib = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta' }) + ' WIB';
