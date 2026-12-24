'use client';
import { useEffect, useState } from 'react';
import { ISSUES } from '@/lib/ticketShared';

export default function ContactDeveloperModal({ onClose, onSent }: { onClose: () => void; onSent: (info: string) => void }) {
  const [issues, setIssues] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const valid = issues.length > 0 || message.trim().length > 0;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  async function kirim() {
    if (!valid) return setError('Pilih minimal satu masalah atau tulis pesan.');
    setBusy(true); setError('');
    try {
      const r = await fetch('/api/tickets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ issues, message }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      onSent(j.emailOk ? '✅ Pesan terkirim ke developer.' : '✅ Pesan tersimpan. Email notifikasi gagal, tetapi developer tetap bisa membacanya di kotak pesan.');
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal mengirim');
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/70 flex items-end sm:items-center justify-center p-3" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="judul-kontak" className="w-full max-w-lg max-h-[90dvh] overflow-y-auto bg-white border border-slate-200 rounded-2xl p-5 text-slate-700">
        <div className="flex items-center justify-between mb-3">
          <h2 id="judul-kontak" className="text-lg font-bold text-slate-800">Kirim Pesan Developer</h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="text-xl px-2 text-slate-500 hover:text-slate-800">✕</button>
        </div>
        <fieldset className="space-y-2">
          <legend className="text-xs text-slate-500 mb-2">Pilih permasalahan (boleh lebih dari satu)</legend>
          {ISSUES.map((i) => (
            <label key={i} className="flex gap-3 items-start text-sm rounded-lg border border-slate-200 px-3 py-2 cursor-pointer hover:bg-slate-50">
              <input type="checkbox" className="mt-1" checked={issues.includes(i)} onChange={(e) => setIssues(e.target.checked ? [...issues, i] : issues.filter((x) => x !== i))} />
              {i}
            </label>
          ))}
        </fieldset>
        <label className="block text-xs text-slate-500 mt-3">
          Tulis pesan
          <textarea value={message} maxLength={5000} onChange={(e) => setMessage(e.target.value)} className="mt-1 w-full h-28 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800" />
        </label>
        {error && <p role="alert" className="text-red-600 text-xs mt-2">{error}</p>}
        <div className="flex justify-end gap-2 mt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-slate-300 text-sm">Batal</button>
          <button type="button" onClick={kirim} disabled={busy || !valid} className="px-4 py-2 rounded-lg bg-sky-600 text-white text-sm font-bold disabled:opacity-40">{busy ? 'Mengirim…' : 'Kirim Pesan'}</button>
        </div>
      </div>
    </div>
  );
}
