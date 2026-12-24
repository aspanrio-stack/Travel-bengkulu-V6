'use client';
import { useCallback, useEffect, useState } from 'react';
import PesanForm from './PesanForm';
import KotakPesan from './KotakPesan';
import type { Pesan } from '@/lib/inbox';
import { BillingState, rupiah, tanggalWib } from '@/lib/billingShared';

type Data = {
  state: BillingState; status: string; locked: boolean; qrisTerpasang: boolean;
  invoices: { id: string; amount: number; status: string; createdAt: string }[];
  logs: { at: string; msg: string }[];
  pesan: Pesan[];
};
const box = 'bg-white/5 border border-white/10 rounded-2xl p-4 mb-4';
const btn = 'px-3 py-1.5 rounded-lg text-xs font-bold border border-white/20';
const input = 'bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm';

export default function DevPanel({ loggedIn }: { loggedIn: boolean }) {
  const [auth, setAuth] = useState(loggedIn);
  const [password, setPassword] = useState('');
  const [data, setData] = useState<Data | null>(null);
  const [date, setDate] = useState('');
  const [qris, setQris] = useState('');
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const r = await fetch('/api/developer', { cache: 'no-store' });
    if (r.status === 401) return setAuth(false);
    if (r.ok) setData(await r.json());
  }, []);
  useEffect(() => { if (auth) load(); }, [auth, load]);

  async function send(url: string, body: object) {
    setMsg('');
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) setMsg(j.error || 'Gagal');
    return r.ok;
  }
  const act = async (body: object) => {
    const ok = await send('/api/developer', body);
    if (ok) { setMsg('✅ Tersimpan'); load(); }
    return ok;
  };

  async function bacaGambar(file?: File) {
    if (!file) return;
    const { default: jsQR } = await import('jsqr');
    const img = await createImageBitmap(file);
    const k = Math.min(1, 1200 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = img.width * k; c.height = img.height * k;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const d = ctx.getImageData(0, 0, c.width, c.height);
    const hasil = jsQR(d.data, d.width, d.height);
    if (hasil) { setQris(hasil.data); setMsg('QR terbaca, tekan Simpan QRIS'); }
    else setMsg('QR tidak terbaca. Potong gambar di bagian QR lalu coba lagi.');
  }

  const shell = (children: React.ReactNode) => (
    <div className="min-h-screen bg-slate-900 text-slate-200 px-4 pt-24 pb-16"><div className="max-w-2xl mx-auto">
      <h1 className="text-xl font-bold text-white mb-4">🛠️ Dasbor Developer · Bengkulu Travel</h1>
      {msg && <p className="text-sm text-yellow-300 mb-3">{msg}</p>}
      {children}
    </div></div>
  );

  if (!auth) return shell(
    <div className={box}>
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password developer" className={`${input} w-full mb-2`} />
      <button className={`${btn} bg-sky-600`} onClick={async () => { if (await send('/api/developer/login', { password })) { setPassword(''); setAuth(true); } }}>Masuk</button>
    </div>,
  );
  if (!data) return shell(<p>Memuat…</p>);
  const s = data.state;

  return shell(<>
    <div className={box}>
      <p className="text-sm">Status: <b>{data.status}</b> · Transaksi: <b>{data.locked ? '🔒 Terkunci' : '🔓 Terbuka'}</b></p>
      <p className="text-sm">Domain berakhir: {s.paidUntil ? tanggalWib(s.paidUntil) : 'belum diatur'}</p>
      <div className="flex flex-wrap gap-2 mt-3">
        {(['auto', 'lock', 'unlock'] as const).map((o) => (
          <button key={o} className={`${btn} ${s.override === o ? 'bg-sky-600' : ''}`} onClick={() => act({ action: 'update', override: o })}>
            {o === 'auto' ? 'Otomatis' : o === 'lock' ? 'Kunci manual' : 'Buka manual'}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 mt-3 items-center">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={input} />
        <button className={btn} disabled={!date} onClick={() => act({ action: 'update', date })}>Set tanggal berakhir</button>
      </div>
    </div>

    <KotakPesan />

    <PesanForm pesan={data.pesan} act={act} />

    <div className={box}>
      <p className="text-sm font-bold mb-2">QRIS developer {data.qrisTerpasang ? '✅ terpasang' : '⚠️ belum dipasang'}</p>
      <input type="file" accept="image/*" onChange={(e) => bacaGambar(e.target.files?.[0])} className="text-xs mb-2" />
      <textarea value={qris} onChange={(e) => setQris(e.target.value)} placeholder="atau tempel teks QRIS statis (000201...)" className={`${input} w-full h-20`} />
      <button className={btn} disabled={!qris} onClick={() => act({ action: 'qris', qris })}>Simpan QRIS</button>
    </div>

    <div className={box}>
      <div className="flex justify-between mb-2"><p className="text-sm font-bold">Transaksi perpanjangan</p><button className={btn} onClick={load}>Refresh</button></div>
      {!data.invoices.length && <p className="text-xs text-slate-400">Belum ada.</p>}
      {data.invoices.map((i) => (
        <div key={i.id} className="flex flex-wrap justify-between gap-2 border-t border-white/10 py-2 text-xs">
          <span>{tanggalWib(i.createdAt)} · {rupiah(i.amount)} · 1 tahun · <b>{i.status}</b></span>
          {(i.status === 'MENUNGGU' || i.status === 'DIBUAT') && (
            <span className="flex gap-2">
              <button className={`${btn} bg-green-600`} onClick={() => confirm(`Uang ${rupiah(i.amount)} sudah masuk?`) && act({ action: 'confirm', id: i.id })}>Konfirmasi</button>
              <button className={btn} onClick={() => confirm('Tolak tagihan ini?') && act({ action: 'reject', id: i.id })}>Tolak</button>
            </span>
          )}
        </div>
      ))}
    </div>

    <div className={box}>
      <p className="text-sm font-bold mb-2">Log</p>
      {data.logs.map((l, n) => <p key={n} className="text-xs text-slate-400">{tanggalWib(l.at)} — {l.msg}</p>)}
    </div>
    <button className={btn} onClick={async () => { await fetch('/api/developer/login', { method: 'DELETE' }); setAuth(false); setData(null); }}>Keluar</button>
  </>);
}
