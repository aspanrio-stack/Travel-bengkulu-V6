-- Verifikasi Kwitansi (QR). Jalankan sekali di Supabase > SQL Editor (aman diulang).
-- Hanya server (service role) yang bisa akses. Data dihapus setelah 6 bulan oleh cron purge harian.
create table if not exists public.kwitansi (
  nomor         text primary key,
  unique_token  text not null unique check (char_length(unique_token) between 20 and 64),
  perusahaan    text not null,
  nama          text not null,
  items         jsonb not null,
  total         bigint not null,
  pembayaran    text not null,
  tanggal       text not null,
  created_at    timestamptz not null default now(),
  expires_at    timestamptz not null
);
create index if not exists kwitansi_expires_idx on public.kwitansi (expires_at);
alter table public.kwitansi enable row level security;
revoke all on public.kwitansi from anon, authenticated;
grant select, insert, update, delete on public.kwitansi to service_role;
