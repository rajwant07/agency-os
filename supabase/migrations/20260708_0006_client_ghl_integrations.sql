create table if not exists public.client_ghl_integrations (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null unique references public.clients(id) on delete cascade,
  ghl_location_id text not null unique,
  ghl_token_encrypted text not null,
  token_hint text,
  is_active boolean not null default true,
  last_verified_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_client_ghl_integrations_updated_at on public.client_ghl_integrations;
create trigger set_client_ghl_integrations_updated_at
before update on public.client_ghl_integrations
for each row execute function public.set_updated_at();

do $$
begin
  if exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname = 'current_user_role'
      and pg_get_function_identity_arguments(p.oid) = ''
  ) then
    alter table public.client_ghl_integrations enable row level security;

    if exists (
      select 1
      from pg_policies
      where schemaname = 'public'
        and tablename = 'client_ghl_integrations'
        and policyname = 'client_ghl_integrations_read_owner_admin'
    ) then
      drop policy "client_ghl_integrations_read_owner_admin" on public.client_ghl_integrations;
    end if;

    create policy "client_ghl_integrations_read_owner_admin"
    on public.client_ghl_integrations
    for select
    using (public.current_user_role() in ('owner', 'admin'));

    if exists (
      select 1
      from pg_policies
      where schemaname = 'public'
        and tablename = 'client_ghl_integrations'
        and policyname = 'client_ghl_integrations_manage_owner_admin'
    ) then
      drop policy "client_ghl_integrations_manage_owner_admin" on public.client_ghl_integrations;
    end if;

    create policy "client_ghl_integrations_manage_owner_admin"
    on public.client_ghl_integrations
    for all
    using (public.current_user_role() in ('owner', 'admin'))
    with check (public.current_user_role() in ('owner', 'admin'));
  else
    raise notice 'Skipping client_ghl_integrations RLS policies because public.current_user_role() is not present in this live project.';
  end if;
end $$;
