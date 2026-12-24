// Sisi klien: daftar tiket, kirim tiket, tandai balasan sudah dibaca.
import { NextRequest, NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { BillingError } from '@/lib/billing';
import { db, cek, kirimEmail, emailDeveloper, urlSitus, TENANT, CLIENT_NAME } from '@/lib/support';
import { ISSUES } from '@/lib/ticketShared';

const deny = () => NextResponse.json({ error: 'Tidak diizinkan' }, { status: 401 });
function gagal(e: unknown) {
  if (e instanceof BillingError) return NextResponse.json({ error: e.message }, { status: 503 });
  console.error('[tickets]', e);
  return NextResponse.json({ error: 'Server error' }, { status: 500 });
}

export async function GET() {
  if (!(await isAdmin())) return deny();
  try {
    const tickets = cek(await db().select('*').eq('tenant_domain', TENANT).order('created_at', { ascending: false }).limit(50));
    return NextResponse.json({ tickets }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) { return gagal(e); }
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return deny();
  try {
    const b = await req.json().catch(() => ({}));
    const issues = Array.isArray(b.issues) ? ISSUES.filter((i) => b.issues.includes(i)) : [];
    const message = String(b.message ?? '').trim();
    if ((!issues.length && !message) || message.length > 5000) {
      return NextResponse.json({ error: 'Pilih minimal satu masalah atau tulis pesan (maks. 5000 karakter)' }, { status: 400 });
    }
    const row = cek(await db().insert({ tenant_domain: TENANT, client_name: CLIENT_NAME, selected_issues: issues, message }).select('id').single());
    const emailOk = await kirimEmail(
      emailDeveloper(),
      `Pesan baru dari ${CLIENT_NAME} (${TENANT})`,
      `Klien: ${CLIENT_NAME}\nDomain: ${TENANT}\nID: ${row!.id}\n\nMasalah:\n${issues.map((i) => `- ${i}`).join('\n') || '- (tidak dipilih)'}\n\nPesan:\n${message || '(kosong)'}\n\nBalas di ${urlSitus}/developer`,
    );
    return NextResponse.json({ ok: true, emailOk });
  } catch (e) { return gagal(e); }
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdmin())) return deny();
  try {
    const { id, repliedAt } = await req.json().catch(() => ({}));
    if (typeof id !== 'string' || typeof repliedAt !== 'string') return NextResponse.json({ error: 'Data tidak lengkap' }, { status: 400 });
    // replied_at ikut dicocokkan: balasan yang baru diubah tidak ikut tertandai
    cek(await db().update({ is_read_by_client: true }).eq('id', id).eq('tenant_domain', TENANT).eq('replied_at', repliedAt));
    return NextResponse.json({ ok: true });
  } catch (e) { return gagal(e); }
}
