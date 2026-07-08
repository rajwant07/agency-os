create extension if not exists "pgcrypto";

alter table public.clients
  add column if not exists industry text,
  add column if not exists status text not null default 'active',
  add column if not exists ghl_location_id text,
  add column if not exists timezone text not null default 'America/Chicago';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'clients_ghl_location_id_key'
  ) then
    alter table public.clients
      add constraint clients_ghl_location_id_key unique (ghl_location_id);
  end if;
end $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.ghl_fdata (
  id uuid primary key default gen_random_uuid(),
  client_name text not null unique,
  total_leads integer not null default 0,
  total_bookings integer not null default 0,
  conversion_rate numeric not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_ghl_fdata_updated_at on public.ghl_fdata;
create trigger set_ghl_fdata_updated_at
before update on public.ghl_fdata
for each row execute function public.set_updated_at();
