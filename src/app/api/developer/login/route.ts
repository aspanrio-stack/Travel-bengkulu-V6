import { NextRequest, NextResponse } from 'next/server';
import { createHash, timingSafeEqual } from 'crypto';
import { devConfigured, signDevToken } from '@/lib/auth';
import { getRedis } from '@/lib/orders';

const same = (a: string, b: string) =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

export async function POST(req: NextRequest) {
  if (!devConfigured()) return NextResponse.json({ error: 'DEV_PASSWORD / BILLING_SECRET belum diatur di Vercel' }, { status: 503 });
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
  const key = `bt:devlogin:${ip}`;
  const n = await getRedis().incr(key);
  if (n === 1) await getRedis().expire(key, 900);
  if (n > 8) return NextResponse.json({ error: 'Terlalu banyak percobaan, tunggu 15 menit' }, { status: 429 });

  const { password } = await req.json().catch(() => ({}));
  if (!same(String(password ?? ''), process.env.DEV_PASSWORD!)) {
    return NextResponse.json({ error: 'Password salah' }, { status: 401 });
  }
  await getRedis().del(key);
  const res = NextResponse.json({ ok: true });
  res.cookies.set('dev_token', await signDevToken(), {
    httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 4 * 3600,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete('dev_token');
  return res;
}
