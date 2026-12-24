'use client';
import { useCallback, useEffect, useState } from 'react';
import { Ticket } from '@/lib/ticketShared';
import { tanggalWib } from '@/lib/billingShared';

const FILTER = ['semua', 'open', 'replied', 'closed'] as const;
const btn = 'px-3 py-1.5 rounded-lg text-xs font-bold border border-white/20';

export default function KotakPesan() {
  const [filter, setFilter] = useState<(typeof FILTER)[number]>('open');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [aktif, setAktif] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/developer/tickets?status=${filter}`, { cache: 'no-store' });
      const j = await r.json();
      if (r.ok) setTickets(j.tickets); else setMsg(j.error);
    } catch { setMsg('Koneksi bermasalah'); }
  }, [filter]);
  useEffect(() => { load(); const t = setInterval(load, 60_000); return () => clearInterval(t); }, [load]);

  async function kirim(body: { id: string; reply?: string; action?: 'close' }) {
    setBusy(true); setMsg('');
    try {
      const r = await fetch('/api/developer/tickets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json();
      if (!r.ok) return setMsg(j.error);
      setMsg(j.emailOk === false ? '✅ Tersimpan, tetapi email ke klien gagal' : '✅ Tersimpan');
      setDraft((d) => ({ ...d, [body.id]: '' }));
      load();
    } catch { setMsg('Koneksi bermasalah'); }
    finally { setBusy(false); }
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-4">
      <p className="text-sm font-bold mb-2">📥 Kotak Pesan Developer</p>
      <div className="flex flex-wrap gap-2 mb-2">
        {FILTER.map((f) => <button key={f} className={`${btn} ${filter === f ? 'bg-sky-600' : ''}`} onClick={() => setFilter(f)}>{f}</button>)}
        <button className={btn} onClick={load}>↻</button>
      </div>
      {msg && <p className="text-xs text-yellow-300 mb-2">{msg}</p>}
      {!tickets.length && <p className="text-xs text-slate-400">Tidak ada pesan.</p>}
      {tickets.map((t) => (
        <div key={t.id} className="border-t border-white/10 py-2">
          <button type="button" className="w-full text-left" onClick={() => setAktif(aktif === t.id ? null : t.id)} aria-expanded={aktif === t.id}>
            <p className="text-sm font-bold truncate">{t.client_name} <span className="text-slate-400 font-normal">· {t.tenant_domain}</span></p>
            <p className="text-xs text-slate-400">{t.status} · {tanggalWib(t.created_at)}{t.status === 'replied' && (t.is_read_by_client ? ' · ✓ dibaca klien' : ' · belum dibaca klien')}</p>
          </button>
          {aktif === t.id && (
            <div className="text-sm mt-2 wrap-break-word">
              <ul className="list-disc pl-4 text-xs">{t.selected_issues.map((i) => <li key={i}>{i}</li>)}</ul>
              {t.message && <p className="mt-2 whitespace-pre-wrap">{t.message}</p>}
              {t.developer_reply && <p className="mt-2 text-emerald-300 whitespace-pre-wrap">↳ {t.developer_reply}</p>}
              {t.status !== 'closed' && (
                <>
                  <textarea value={draft[t.id] ?? ''} maxLength={5000} onChange={(e) => setDraft({ ...draft, [t.id]: e.target.value })} placeholder={t.developer_reply ? 'Ganti jawaban…' : 'Tulis jawaban…'} className="mt-2 w-full h-24 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm" />
                  <div className="flex gap-2">
                    <button className={`${btn} bg-sky-600 disabled:opacity-40`} disabled={busy || !draft[t.id]?.trim()} onClick={() => kirim({ id: t.id, reply: draft[t.id] })}>Kirim Jawaban</button>
                    <button className={btn} disabled={busy} onClick={() => kirim({ id: t.id, action: 'close' })}>Tutup tiket</button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
