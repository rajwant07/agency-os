create table if not exists public.ghl_fdata (
  id uuid primary key default gen_random_uuid(),
  client_name text not null unique,
  total_leads integer not null default 0,
  total_bookings integer not null default 0,
  conversion_rate numeric not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_ghl_fdata_updated_at
before update on public.ghl_fdata
for each row execute function public.set_updated_at();

alter table public.ghl_fdata enable row level security;

create or replace function public.current_user_client_name()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select c.name
  from public.clients c
  where c.id = public.current_user_client_id()
  limit 1
$$;

create policy "ghl_fdata_read"
on public.ghl_fdata
for select
using (
  public.current_user_role() in ('owner', 'admin', 'viewer')
  or (
    public.current_user_role() = 'account_manager'
    and exists (
      select 1
      from public.account_manager_clients amc
      join public.clients c on c.id = amc.client_id
      where amc.account_manager_user_id = public.current_user_profile_id()
        and c.name = ghl_fdata.client_name
    )
  )
  or (
    public.current_user_role() in ('client_owner', 'client_marketing_manager')
    and public.current_user_client_name() = ghl_fdata.client_name
  )
);

create policy "ghl_fdata_manage_owner_admin"
on public.ghl_fdata
for all
using (public.current_user_role() in ('owner', 'admin'))
with check (public.current_user_role() in ('owner', 'admin'));
