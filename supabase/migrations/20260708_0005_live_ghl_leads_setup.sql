create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.ghl_leads (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  ghl_contact_id text not null,
  ghl_opportunity_id text,
  lead_name text,
  email text,
  phone text,
  source text,
  campaign_name text,
  status text,
  tags text[] not null default '{}',
  lead_created_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'ghl_leads_client_id_ghl_contact_id_key'
  ) then
    alter table public.ghl_leads
      add constraint ghl_leads_client_id_ghl_contact_id_key unique (client_id, ghl_contact_id);
  end if;
end $$;

drop trigger if exists set_ghl_leads_updated_at on public.ghl_leads;
create trigger set_ghl_leads_updated_at
before update on public.ghl_leads
for each row execute function public.set_updated_at();

do $$
begin
  if exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname = 'can_access_client'
      and pg_get_function_identity_arguments(p.oid) = 'target_client_id uuid'
  ) and exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname = 'current_user_role'
      and pg_get_function_identity_arguments(p.oid) = ''
  ) then
    alter table public.ghl_leads enable row level security;

    if not exists (
      select 1
      from pg_policies
      where schemaname = 'public'
        and tablename = 'ghl_leads'
        and policyname = 'ghl_leads_read'
    ) then
      create policy "ghl_leads_read"
      on public.ghl_leads
      for select
      using (public.can_access_client(client_id));
    end if;

    if not exists (
      select 1
      from pg_policies
      where schemaname = 'public'
        and tablename = 'ghl_leads'
        and policyname = 'ghl_leads_manage_owner_admin'
    ) then
      create policy "ghl_leads_manage_owner_admin"
      on public.ghl_leads
      for all
      using (public.current_user_role() in ('owner', 'admin'))
      with check (public.current_user_role() in ('owner', 'admin'));
    end if;
  else
    raise notice 'Skipping ghl_leads RLS policies because public.can_access_client/current_user_role are not present in this live project.';
  end if;
end $$;
