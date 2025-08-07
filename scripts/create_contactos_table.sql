create table public.contactos (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  message text not null,
  created_at timestamp with time zone default now()
);

alter table public.contactos enable row level security;

create policy "Allow authenticated users to insert contacts."
on public.contactos for insert
with check (auth.role() = 'authenticated');

create policy "Allow admin users to view all contacts."
on public.contactos for select
using (auth.role() = 'service_role'); -- Assuming 'service_role' is used for admin access
