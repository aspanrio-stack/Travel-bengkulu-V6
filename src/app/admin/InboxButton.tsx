'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { tanggalWib } from '@/lib/billingShared';
import type { Pesan } from '@/lib/inbox';

export default function InboxButton() {
  const router = useRouter();
  const [pesan, setPesan] = useState<Pesan[]>([]);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/inbox', { cache: 'no-store' });
      if (r.ok) setPesan((await r.json()).pesan);
    } catch { /* dicoba lagi pada putaran berikutnya */ }
  }, []);
  useEffect(() => {
    load();
    const t = setInterval(load, 30_000);
    window.addEventListener('focus', load);
    return () => { clearInterval(t); window.removeEventListener('focus', load); };
  }, [load]);

  const belum = pesan.filter((p) => !p.readAt).length;

  async function buka(id: string) {
    await fetch('/api/inbox', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) }).catch(() => {});
    router.push(`/admin/inbox/${id}`);
  }

  return (
    <div className="relative">
      <button type="button" onClick={() => { setOpen(!open); load(); }} aria-label={`Kotak masuk, ${belum} belum dibaca`} className="relative text-lg bg-white hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg">
        📬
        {belum > 0 && <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-5 h-5 px-1 flex items-center justify-center">{belum > 99 ? '99+' : belum}</span>}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          {/* Di HP menempel ke lebar layar supaya tidak terpotong */}
          <div className="fixed inset-x-3 top-24 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 z-50 max-h-96 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-2xl text-left">
            <p className="px-4 py-3 text-sm font-bold text-slate-800 border-b border-slate-200">Pesan Developer</p>
            {!pesan.length && <p className="px-4 py-6 text-xs text-slate-500 text-center">Belum ada pesan.</p>}
            {pesan.map((p) => (
              <button key={p.id} type="button" onClick={() => buka(p.id)} className={`block w-full text-left px-4 py-3 border-b border-slate-100 hover:bg-slate-50 ${p.readAt ? '' : 'bg-sky-500/10'}`}>
                <p className={`text-sm truncate ${p.readAt ? 'text-slate-600' : 'font-bold text-slate-800'}`}>{!p.readAt && '● '}{p.judul}</p>
                <p className="text-xs text-slate-500 truncate">{p.isi}</p>
                <p className="text-[10px] text-slate-500 mt-1">{tanggalWib(p.createdAt)}</p>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
