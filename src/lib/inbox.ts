// Pesan developer → admin klien, disimpan di Redis.
import { randomUUID } from 'crypto';
import { getRedis } from './orders';
import { BillingError } from './billing';

const KEY = 'bt:inbox';
export type Pesan = { id: string; judul: string; isi: string; createdAt: string; updatedAt?: string; readAt: string | null };

export async function daftarPesan(): Promise<Pesan[]> {
  const semua = Object.values(await getRedis().hgetall(KEY)).map((r) => JSON.parse(r) as Pesan);
  return semua.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export async function ambilPesan(id: string): Promise<Pesan | null> {
  const raw = await getRedis().hget(KEY, id);
  return raw ? JSON.parse(raw) : null;
}
const simpan = (p: Pesan) => getRedis().hset(KEY, p.id, JSON.stringify(p));

/** Buat pesan baru, atau ubah bila id diisi (pesan yang diubah jadi belum dibaca lagi). */
export async function kirimPesan(judul: unknown, isi: unknown, id?: string) {
  const j = String(judul ?? '').trim(), t = String(isi ?? '').trim();
  if (!j || !t || j.length > 120 || t.length > 5000) throw new BillingError('Judul (maks 120) dan isi (maks 5000) wajib diisi');
  const lama = id ? await ambilPesan(id) : null;
  if (id && !lama) throw new BillingError('Pesan tidak ditemukan');
  const now = new Date().toISOString();
  await simpan({ id: lama?.id ?? randomUUID(), judul: j, isi: t, createdAt: lama?.createdAt ?? now, updatedAt: lama ? now : undefined, readAt: null });
}
export async function tandaiDibaca(id: string) {
  const p = await ambilPesan(id);
  if (p && !p.readAt) await simpan({ ...p, readAt: new Date().toISOString() });
}
export const hapusPesan = (id: string) => getRedis().hdel(KEY, id);
