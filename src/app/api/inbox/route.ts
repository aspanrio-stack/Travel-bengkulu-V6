import { NextRequest, NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { daftarPesan, tandaiDibaca } from '@/lib/inbox';

const deny = () => NextResponse.json({ error: 'Tidak diizinkan' }, { status: 401 });

export async function GET() {
  if (!(await isAdmin())) return deny();
  return NextResponse.json({ pesan: await daftarPesan() }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return deny();
  const { id } = await req.json().catch(() => ({}));
  if (typeof id !== 'string') return NextResponse.json({ error: 'ID wajib' }, { status: 400 });
  await tandaiDibaca(id);
  return NextResponse.json({ ok: true });
}
