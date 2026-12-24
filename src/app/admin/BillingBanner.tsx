'use client';
import { useCallback, useEffect, useState } from 'react';
import { BillingState, BillingStatus, TARIF_TAHUNAN, PPN, PPN_PERSEN, TOTAL, WARN_DAYS, DAY_MS, rupiah, tanggalWib } from '@/lib/billingShared';

type Data = { state: BillingState; locked: boolean; invoices: { id: string; status: string; amount: number }[] };
type Tagihan = { invoice: { id: string; sig: string; amount: number }; qrDataUrl: string };

const BOX: Record<BillingStatus, string> = {
  AKTIF: 'border-green-200 bg-green-50',
  MENDEKATI: 'border-amber-300 bg-amber-50',
  TERLAMBAT: 'border-red-300 bg-red-50',
  BELUM_DIATUR: 'border-slate-200 bg-white',
};

function sisa(ms: number) {
  const s = Math.floor(Math.abs(ms) / 1000);
  return `${Math.floor(s / 86400)} hari ${Math.floor(s / 3600) % 24} jam ${Math.floor(s / 60) % 60} mnt ${s % 60} dtk`;
}

export default function BillingBanner() {
  const [data, setData] = useState<Data | null>(null);
  const [now, setNow] = useState(0);
  const [open, setOpen] = useState(false);
  const [tagihan, setTagihan] = useState<Tagihan | null>(null);
  const [msg, setMsg] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch('/api/billing', { cache: 'no-store' });
    if (r.ok) setData(await r.json());
  }, []);
  useEffect(() => {
    load();
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [load]);

  if (!data) return null;
  const { state } = data;
  const left = state.paidUntil ? Date.parse(state.paidUntil) - now : 0;
  const status: BillingStatus = !state.paidUntil ? 'BELUM_DIATUR' : left <= 0 ? 'TERLAMBAT' : left <= WARN_DAYS * DAY_MS ? 'MENDEKATI' : 'AKTIF';
  const waiting = data.invoices.find((i) => i.status === 'MENUNGGU');

  async function post(body: object) {
    setBusy(true); setMsg('');
    try {
      const r = await fetch('/api/billing', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json();
      if (!r.ok) { setMsg(j.error || 'Gagal'); return null; }
      return j;
    } catch { setMsg('Koneksi bermasalah'); return null; }
    finally { setBusy(false); }
  }

  return (
    <section className={`rounded-2xl border p-5 mb-6 text-slate-700 ${BOX[status]}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold">{status === 'TERLAMBAT' ? 'Domain Anda telah berakhir' : 'Domain Anda akan berakhir'}</p>
          <p className="text-2xl font-extrabold text-slate-800 tabular-nums mt-1">
            {state.paidUntil ? (left > 0 ? `dalam ${sisa(left)}` : `lewat ${sisa(left)}`) : 'Tanggal belum ditetapkan'}
          </p>
          {state.paidUntil && <p className="text-xs mt-1">Tanggal berakhir: {tanggalWib(state.paidUntil)}</p>}
          {data.locked && <p className="text-xs font-bold text-red-600 mt-1">🔒 Pemesanan online sedang dikunci. Halaman website tetap tampil.</p>}
          {waiting && <p className="text-xs text-sky-700 mt-1">⏳ Pembayaran {rupiah(waiting.amount)} menunggu konfirmasi developer.</p>}
        </div>
        <button type="button" onClick={() => { setOpen(!open); setTagihan(null); setMsg(''); }} className="bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold px-4 py-2 rounded-xl">
          {open ? 'Tutup' : 'Perpanjang'}
        </button>
      </div>
      {info && <p className="text-xs mt-3">{info}</p>}

      {open && (
        <div className="mt-4 border-t border-slate-200 pt-4 text-sm max-w-sm">
          <p className="font-bold text-slate-800">Perpanjangan 1 tahun</p>
          <dl className="mt-2 space-y-1">
            <div className="flex justify-between"><dt>Tarif per tahun</dt><dd>{rupiah(TARIF_TAHUNAN)}</dd></div>
            <div className="flex justify-between"><dt>PPN {PPN_PERSEN}%</dt><dd>{rupiah(PPN)}</dd></div>
            <div className="flex justify-between font-bold text-slate-800 border-t border-slate-200 pt-1"><dt>Total</dt><dd>{rupiah(TOTAL)}</dd></div>
          </dl>

          {!tagihan ? (
            <button type="button" disabled={busy} onClick={async () => { const j = await post({ action: 'create' }); if (j) setTagihan(j); }} className="mt-3 w-full bg-green-600 disabled:opacity-40 text-white font-bold px-4 py-2 rounded-xl">
              {busy ? 'Memproses…' : 'Bayar'}
            </button>
          ) : (
            <div className="mt-3 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={tagihan.qrDataUrl} alt={`QRIS ${rupiah(tagihan.invoice.amount)}`} className="mx-auto rounded-xl w-64 border border-slate-200" />
              <div className="mt-3 text-left rounded-xl border border-sky-200 bg-sky-50 p-4">
                <p className="font-bold text-slate-800">Cara Pembayaran</p>
                <ol className="list-decimal pl-4 mt-1 text-xs space-y-1">
                  <li>Scan QRIS di atas, atau unduh lalu unggah gambarnya di aplikasi e-wallet / m-banking.</li>
                  <li>Pastikan nama merchant <b>Persada Digital Creative</b> (developer website) dan nominalnya {rupiah(tagihan.invoice.amount)}.</li>
                  <li>Selesaikan pembayaran, lalu tekan &quot;Saya sudah bayar&quot;. QR berlaku 24 jam.</li>
                </ol>
                <a href={tagihan.qrDataUrl} download={`QRIS-${tagihan.invoice.amount}.png`} className="mt-3 block text-center bg-white border border-slate-300 rounded-lg py-2 text-xs font-bold text-slate-800">⬇️ Download QRIS</a>
              </div>
              <button type="button" disabled={busy} onClick={async () => {
                const j = await post({ action: 'claim', id: tagihan.invoice.id, sig: tagihan.invoice.sig });
                if (!j) return;
                setInfo(j.emailOk ? '✅ Laporan pembayaran terkirim ke developer.' : '⚠️ Pembayaran tercatat, tetapi email ke developer gagal. Mohon kabari lewat tombol Kirim Pesan Developer.');
                setTagihan(null); setOpen(false); load();
              }} className="mt-3 bg-sky-600 disabled:opacity-50 text-white font-bold px-4 py-2 rounded-xl">
                {busy ? 'Mengirim…' : 'Saya sudah bayar'}
              </button>
            </div>
          )}
          {msg && <p className="text-red-600 text-xs mt-2">{msg}</p>}
        </div>
      )}
    </section>
  );
}
