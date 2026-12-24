'use client';
import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import InboxButton from './InboxButton';
import ContactDeveloperModal from './ContactDeveloperModal';
import TicketBell from './TicketBell';
import { Ticket, BUKA_FORM } from '@/lib/ticketShared';

const ALAMAT = 'BTN Air Bang, Curup, Rejang Lebong, Bengkulu';

export default function AdminHeader({ onLogout, onRefresh }: { onLogout: () => void; onRefresh?: () => void }) {
  const [form, setForm] = useState(false);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/tickets', { cache: 'no-store' });
      const j = await r.json();
      if (r.ok) { setTickets(j.tickets); setError(''); } else setError(j.error || 'Gagal memuat pesan');
    } catch { setError('Koneksi bermasalah'); }
  }, []);
  useEffect(() => {
    load();
    const t = setInterval(load, 30_000);
    const buka = () => setForm(true);
    window.addEventListener('focus', load);
    window.addEventListener(BUKA_FORM, buka);
    return () => { clearInterval(t); window.removeEventListener('focus', load); window.removeEventListener(BUKA_FORM, buka); };
  }, [load]);
  const tutup = useCallback(() => setForm(false), []);

  return (
    <header className="bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Image src="/logo.png" alt="Logo Travel Bengkulu" width={48} height={48} className="w-12 h-12 object-contain shrink-0" />
          <div className="min-w-0">
            <p className="font-bold text-slate-800 leading-tight">Travel Bengkulu</p>
            <p className="text-slate-500 text-xs">{ALAMAT}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setForm(true)} className="text-sm bg-sky-600 hover:bg-sky-500 text-white px-3 py-2 rounded-lg font-semibold">
            Kirim Pesan Developer
          </button>
          <TicketBell tickets={tickets} error={error} reload={load} />
          <InboxButton />
          {onRefresh && <button type="button" onClick={onRefresh} title="Refresh" className="p-2 rounded-lg hover:bg-slate-100">🔄</button>}
          <button type="button" onClick={onLogout} className="text-sm text-slate-500 hover:text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 font-medium">Keluar</button>
        </div>
      </div>
      {info && <p className="max-w-7xl mx-auto px-4 pb-2 text-sm text-emerald-700">{info}</p>}
      {form && <ContactDeveloperModal onClose={tutup} onSent={(m) => { setInfo(m); load(); }} />}
    </header>
  );
}
