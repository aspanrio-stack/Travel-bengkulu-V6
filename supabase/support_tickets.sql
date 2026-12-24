-- Tiket dukungan klien <-> developer. Jalankan sekali di Supabase > SQL Editor (aman diulang).
create table if not exists public.support_tickets (
  id                uuid primary key default gen_random_uuid(),
  tenant_domain     text not null,
  client_name       text not null,
  selected_issues   jsonb not null default '[]'::jsonb check (jsonb_typeof(selected_issues) = 'array'),
  message           text not null default '' check (char_length(message) <= 5000),
  status            text not null default 'open' check (status in ('open','replied','closed')),
  developer_reply   text check (char_length(developer_reply) <= 5000),
  replied_at        timestamptz,
  is_read_by_client boolean not null default true,   -- menjadi false saat developer membalas
  created_at        timestamptz not null default now(),
  check (jsonb_array_length(selected_issues) > 0 or char_length(message) > 0)
);

create index if not exists support_tickets_tenant_idx on public.support_tickets (tenant_domain, created_at desc);
create index if not exists support_tickets_status_idx on public.support_tickets (status, created_at desc);
create index if not exists support_tickets_unread_idx on public.support_tickets (tenant_domain)
  where status = 'replied' and is_read_by_client = false;

-- Keamanan: RLS aktif TANPA policy, jadi anon/authenticated tidak bisa membaca atau menulis.
-- Hanya server (service role key) yang punya akses.
alter table public.support_tickets enable row level security;
revoke all on public.support_tickets from anon, authenticated;
grant select, insert, update, delete on public.support_tickets to service_role;
