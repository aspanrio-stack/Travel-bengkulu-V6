import { NextRequest, NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { billingView, createInvoice, claimInvoice, BillingError } from '@/lib/billing';

const deny = () => NextResponse.json({ error: 'Tidak diizinkan' }, { status: 401 });

export async function GET() {
  if (!(await isAdmin())) return deny();
  const v = await billingView();
  return NextResponse.json({ ...v, invoices: v.invoices.map(({ sig: _, ...i }) => i) });
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return deny();
  try {
    const b = await req.json();
    if (b.action === 'create') return NextResponse.json(await createInvoice());
    if (b.action === 'claim') return NextResponse.json(await claimInvoice(b.id, b.sig));
    return NextResponse.json({ error: 'Aksi tidak dikenal' }, { status: 400 });
  } catch (e) {
    if (e instanceof BillingError) return NextResponse.json({ error: e.message }, { status: 400 });
    console.error('[billing]', e);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
