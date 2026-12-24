'use client';
import { useState } from 'react';
import { tanggalWib } from '@/lib/billingShared';
import type { Pesan } from '@/lib/inbox';

const input = 'w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm mb-2';
const btn = 'px-3 py-1.5 rounded-lg text-xs font-bold border border-white/20';

export default function PesanForm({ pesan, act }: { pesan: Pesan[]; act: (body: object) => Promise<boolean> }) {
  const [id, setId] = useState('');
  const [judul, setJudul] = useState('');
  const [isi, setIsi] = useState('');
  const [busy, setBusy] = useState(false);
  const reset = () => { setId(''); setJudul(''); setIsi(''); };

  async function kirim() {
    setBusy(true);
    if (await act({ action: 'pesan', id: id || undefined, judul, isi })) reset();
    setBusy(false);
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-4">
      <p className="text-sm font-bold mb-2">✉️ {id ? 'Edit pesan' : 'Kirim pesan ke Admin Klien'}</p>
      <input value={judul} maxLength={120} onChange={(e) => setJudul(e.target.value)} placeholder="Judul pesan" className={input} />
      <textarea value={isi} maxLength={5000} onChange={(e) => setIsi(e.target.value)} placeholder="Isi pesan" className={`${input} h-28`} />
      <button className={`${btn} bg-sky-600 disabled:opacity-40`} disabled={busy || !judul.trim() || !isi.trim()} onClick={kirim}>{id ? 'Simpan perubahan' : 'Kirim'}</button>
      {id && <button className={`${btn} ml-2`} onClick={reset}>Batal</button>}
      {pesan.map((p) => (
        <div key={p.id} className="flex justify-between gap-2 border-t border-white/10 mt-2 pt-2 text-xs">
          <span className="min-w-0">
            <b className="block truncate">{p.judul}</b>
            <span className="text-slate-400">{tanggalWib(p.createdAt)} · {p.readAt ? '✓ dibaca' : 'belum dibaca'}</span>
          </span>
          <span className="flex gap-2 shrink-0 items-start">
            <button className={btn} onClick={() => { setId(p.id); setJudul(p.judul); setIsi(p.isi); }}>Edit</button>
            <button className={btn} onClick={async () => { if (confirm('Hapus pesan ini?') && (await act({ action: 'hapusPesan', id: p.id })) && id === p.id) reset(); }}>Hapus</button>
          </span>
        </div>
      ))}
    </div>
  );
}
