'use client';
import { useState } from 'react';
import { Ticket, belumDibaca } from '@/lib/ticketShared';
import { tanggalWib } from '@/lib/billingShared';

const LABEL = { open: 'Menunggu balasan', replied: 'Sudah dibalas', closed: 'Selesai' };

export default function TicketBell({ tickets, error, reload }: { tickets: Ticket[]; error: string; reload: () => void }) {
  const [open, setOpen] = useState(false);
  const [aktif, setAktif] = useState<string | null>(null);
  const n = tickets.filter(belumDibaca).length;

  async function buka(t: Ticket) {
    setAktif(aktif === t.id ? null : t.id);
    if (!t.is_read_by_client && t.replied_at) {
      await fetch('/api/tickets', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: t.id, repliedAt: t.replied_at }) }).catch(() => {});
      reload();
    }
  }

  return (
    <>
      <button type="button" onClick={() => { setOpen(true); reload(); }} aria-label={`Balasan developer, ${n} belum dibaca`} className="relative text-lg bg-white hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg">
        🔔
        {n > 0 && <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-5 h-5 px-1 flex items-center justify-center">{n > 99 ? '99+' : n}</span>}
      </button>
      {open && (
        <div className="fixed inset-0 z-[90] bg-black/60 flex justify-end" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <aside className="w-full max-w-md h-full overflow-y-auto bg-white border-l border-slate-200 p-4 text-left">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-bold text-slate-800">Riwayat Pesan ke Developer</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Tutup" className="text-slate-500 text-xl px-2">✕</button>
            </div>
            {error && <p className="text-red-600 text-xs mb-2">{error}</p>}
            {!tickets.length && !error && <p className="text-slate-500 text-sm">Belum ada pesan.</p>}
            {tickets.map((t) => (
              <div key={t.id} className={`border rounded-xl mb-2 ${belumDibaca(t) ? 'border-sky-400 bg-sky-500/10' : 'border-slate-200'}`}>
                <button type="button" onClick={() => buka(t)} aria-expanded={aktif === t.id} className="w-full text-left p-3">
                  <p className={`text-sm truncate ${belumDibaca(t) ? 'font-bold text-slate-800' : 'text-slate-700'}`}>{belumDibaca(t) && '● '}{t.selected_issues[0] || t.message}</p>
                  <p className="text-[11px] text-slate-500 mt-1">{LABEL[t.status]} · {tanggalWib(t.created_at)}</p>
                </button>
                {aktif === t.id && (
                  <div className="px-3 pb-3 text-sm text-slate-700 wrap-break-word">
                    <ul className="list-disc pl-4 text-xs text-slate-600">{t.selected_issues.map((i) => <li key={i}>{i}</li>)}</ul>
                    {t.message && <p className="mt-2 whitespace-pre-wrap">{t.message}</p>}
                    {t.developer_reply && (
                      <div className="mt-3 rounded-lg bg-emerald-500/10 border border-emerald-400/30 p-3">
                        <p className="text-[11px] font-bold text-emerald-700">Balasan developer{t.replied_at && ` · ${tanggalWib(t.replied_at)}`}</p>
                        <p className="mt-1 whitespace-pre-wrap">{t.developer_reply}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </aside>
        </div>
      )}
    </>
  );
}
