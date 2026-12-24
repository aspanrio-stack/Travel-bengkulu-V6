// Sisi developer: tiket dari semua klien, balas, tutup.
import { NextRequest, NextResponse } from 'next/server';
import { isDeveloper } from '@/lib/auth';
import { BillingError } from '@/lib/billing';
import { db, cek, kirimEmail, urlSitus, TENANT } from '@/lib/support';

const deny = () => NextResponse.json({ error: 'Tidak diizinkan' }, { status: 401 });
function gagal(e: unknown) {
  if (e instanceof BillingError) return NextResponse.json({ error: e.message }, { status: 503 });
  console.error('[dev-tickets]', e);
  return NextResponse.json({ error: 'Server error' }, { status: 500 });
}

export async function GET(req: NextRequest) {
  if (!(await isDeveloper())) return deny();
  try {
    const status = req.nextUrl.searchParams.get('status');
    let q = db().select('*').order('created_at', { ascending: false }).limit(100);
    if (status === 'open' || status === 'replied' || status === 'closed') q = q.eq('status', status);
    return NextResponse.json({ tickets: cek(await q) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) { return gagal(e); }
}

export async function POST(req: NextRequest) {
  if (!(await isDeveloper())) return deny();
  try {
    const { id, reply, action } = await req.json().catch(() => ({}));
    if (typeof id !== 'string') return NextResponse.json({ error: 'ID wajib' }, { status: 400 });
    if (action === 'close') {
      cek(await db().update({ status: 'closed' }).eq('id', id));
      return NextResponse.json({ ok: true });
    }
    const text = String(reply ?? '').trim();
    if (!text || text.length > 5000) return NextResponse.json({ error: 'Jawaban wajib diisi (maks. 5000)' }, { status: 400 });
    const row = cek(await db()
      .update({ developer_reply: text, status: 'replied', is_read_by_client: false, replied_at: new Date().toISOString() })
      .eq('id', id).select('tenant_domain').single());

    // Email klien opsional. Hanya untuk situs ini agar tidak salah alamat antar klien.
    const to = process.env.CLIENT_NOTIFY_EMAIL;
    const emailOk = to && row!.tenant_domain === TENANT
      ? await kirimEmail(to, 'Developer sudah membalas pesan Anda', `Ada balasan baru dari developer. Buka dasbor admin lalu tekan ikon lonceng:\n${urlSitus}/admin`)
      : null;
    return NextResponse.json({ ok: true, emailOk });
  } catch (e) { return gagal(e); }
}
