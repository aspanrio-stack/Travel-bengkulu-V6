import { NextRequest, NextResponse } from 'next/server';
import { isDeveloper } from '@/lib/auth';
import { billingView, getLogs, getQris, setQris, getState, saveState, decideInvoice, log, BillingError } from '@/lib/billing';
import { daftarPesan, kirimPesan, hapusPesan } from '@/lib/inbox';

const deny = () => NextResponse.json({ error: 'Tidak diizinkan' }, { status: 401 });

export async function GET() {
  if (!(await isDeveloper())) return deny();
  return NextResponse.json({ ...(await billingView()), logs: await getLogs(), pesan: await daftarPesan(), qrisTerpasang: !!(await getQris()) });
}

export async function POST(req: NextRequest) {
  if (!(await isDeveloper())) return deny();
  try {
    const b = await req.json();
    if (b.action === 'confirm' || b.action === 'reject') await decideInvoice(b.id, b.action === 'confirm');
    else if (b.action === 'pesan') await kirimPesan(b.judul, b.isi, b.id ? String(b.id) : undefined);
    else if (b.action === 'hapusPesan') await hapusPesan(String(b.id));
    else if (b.action === 'qris') await setQris(String(b.qris).trim());
    else if (b.action === 'update') {
      const s = await getState();
      if (['auto', 'lock', 'unlock'].includes(b.override)) s.override = b.override;
      if (b.date) {
        const d = new Date(`${b.date}T23:59:59+07:00`);
        if (Number.isNaN(d.getTime())) throw new BillingError('Tanggal tidak valid');
        s.paidUntil = d.toISOString();
      }
      await saveState(s);
      await log(`Developer mengubah: ${JSON.stringify({ ...b, action: undefined })}`);
    } else throw new BillingError('Aksi tidak dikenal');
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof BillingError) return NextResponse.json({ error: e.message }, { status: 400 });
    console.error('[developer]', e);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
