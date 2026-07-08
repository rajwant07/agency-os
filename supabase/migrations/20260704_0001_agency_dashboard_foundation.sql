create extension if not exists "pgcrypto";

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text,
  status text not null default 'active',
  ghl_location_id text unique,
  timezone text not null default 'America/Chicago',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text,
  email text,
  role text not null check (role in ('owner','admin','viewer','account_manager','client_owner','client_marketing_manager')),
  client_id uuid references public.clients(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (role in ('client_owner', 'client_marketing_manager') and client_id is not null)
    or (role not in ('client_owner', 'client_marketing_manager'))
  )
);

create table if not exists public.account_manager_clients (
  id uuid primary key default gen_random_uuid(),
  account_manager_user_id uuid not null references public.profiles(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (account_manager_user_id, client_id)
);

create table if not exists public.creative_assets (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  video_name text not null,
  date_assigned date,
  final_file_url text,
  campaign_name text,
  platform text,
  creative_type text,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.creative_performance (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  creative_id uuid references public.creative_assets(id) on delete set null,
  campaign_name text,
  date date not null,
  clicks integer not null default 0,
  spend numeric not null default 0,
  actions_lead integer not null default 0,
  ctr numeric not null default 0,
  cpc numeric not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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
  updated_at timestamptz not null default now(),
  unique (client_id, ghl_contact_id)
);

create table if not exists public.ghl_bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  ghl_contact_id text not null,
  ghl_opportunity_id text not null,
  booking_status text not null,
  appointment_date timestamptz,
  booked_at timestamptz,
  pipeline_stage text,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client_id, ghl_opportunity_id)
);

create table if not exists public.revenue_rules (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete cascade,
  tag_name text not null,
  revenue_value numeric not null,
  service_name text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sync_logs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete set null,
  source text not null,
  status text not null,
  message text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  metadata jsonb not null default '{}'::jsonb
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.current_user_profile()
returns public.profiles
language sql
stable
security definer
set search_path = public
as $$
  select p.*
  from public.profiles p
  where p.auth_user_id = auth.uid()
  limit 1
$$;

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select (public.current_user_profile()).role
$$;

create or replace function public.current_user_profile_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select (public.current_user_profile()).id
$$;

create or replace function public.current_user_client_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select (public.current_user_profile()).client_id
$$;

create or replace function public.is_internal_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_role() in ('owner', 'admin', 'viewer', 'account_manager')
$$;

create or replace function public.can_access_client(target_client_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when public.current_user_role() in ('owner', 'admin', 'viewer') then true
    when public.current_user_role() = 'account_manager' then exists (
      select 1
      from public.account_manager_clients amc
      where amc.account_manager_user_id = public.current_user_profile_id()
        and amc.client_id = target_client_id
    )
    when public.current_user_role() in ('client_owner', 'client_marketing_manager') then public.current_user_client_id() = target_client_id
    else false
  end
$$;

create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger set_clients_updated_at
before update on public.clients
for each row execute function public.set_updated_at();

create trigger set_creative_assets_updated_at
before update on public.creative_assets
for each row execute function public.set_updated_at();

create trigger set_creative_performance_updated_at
before update on public.creative_performance
for each row execute function public.set_updated_at();

create trigger set_ghl_leads_updated_at
before update on public.ghl_leads
for each row execute function public.set_updated_at();

create trigger set_ghl_bookings_updated_at
before update on public.ghl_bookings
for each row execute function public.set_updated_at();

create trigger set_revenue_rules_updated_at
before update on public.revenue_rules
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.account_manager_clients enable row level security;
alter table public.creative_assets enable row level security;
alter table public.creative_performance enable row level security;
alter table public.ghl_leads enable row level security;
alter table public.ghl_bookings enable row level security;
alter table public.revenue_rules enable row level security;
alter table public.sync_logs enable row level security;

create policy "profiles_select_self_or_internal"
on public.profiles
for select
using (
  auth.uid() = auth_user_id
  or public.current_user_role() in ('owner', 'admin', 'viewer')
);

create policy "profiles_manage_owner_admin"
on public.profiles
for all
using (public.current_user_role() in ('owner', 'admin'))
with check (public.current_user_role() in ('owner', 'admin'));

create policy "clients_read_access"
on public.clients
for select
using (public.can_access_client(id));

create policy "clients_manage_owner_admin"
on public.clients
for all
using (public.current_user_role() in ('owner', 'admin'))
with check (public.current_user_role() in ('owner', 'admin'));

create policy "account_manager_clients_read_internal"
on public.account_manager_clients
for select
using (
  public.current_user_role() in ('owner', 'admin', 'viewer')
  or account_manager_user_id = public.current_user_profile_id()
);

create policy "account_manager_clients_manage_owner_admin"
on public.account_manager_clients
for all
using (public.current_user_role() in ('owner', 'admin'))
with check (public.current_user_role() in ('owner', 'admin'));

create policy "creative_assets_read"
on public.creative_assets
for select
using (public.can_access_client(client_id));

create policy "creative_assets_manage_owner_admin"
on public.creative_assets
for all
using (public.current_user_role() in ('owner', 'admin'))
with check (public.current_user_role() in ('owner', 'admin'));

create policy "creative_performance_read"
on public.creative_performance
for select
using (public.can_access_client(client_id));

create policy "creative_performance_manage_owner_admin"
on public.creative_performance
for all
using (public.current_user_role() in ('owner', 'admin'))
with check (public.current_user_role() in ('owner', 'admin'));

create policy "ghl_leads_read"
on public.ghl_leads
for select
using (public.can_access_client(client_id));

create policy "ghl_leads_manage_owner_admin"
on public.ghl_leads
for all
using (public.current_user_role() in ('owner', 'admin'))
with check (public.current_user_role() in ('owner', 'admin'));

create policy "ghl_bookings_read"
on public.ghl_bookings
for select
using (public.can_access_client(client_id));

create policy "ghl_bookings_manage_owner_admin"
on public.ghl_bookings
for all
using (public.current_user_role() in ('owner', 'admin'))
with check (public.current_user_role() in ('owner', 'admin'));

create policy "revenue_rules_read"
on public.revenue_rules
for select
using (client_id is null or public.can_access_client(client_id));

create policy "revenue_rules_manage_owner_admin"
on public.revenue_rules
for all
using (public.current_user_role() in ('owner', 'admin'))
with check (public.current_user_role() in ('owner', 'admin'));

create policy "sync_logs_read"
on public.sync_logs
for select
using (client_id is null or public.can_access_client(client_id));

create policy "sync_logs_manage_owner_admin"
on public.sync_logs
for all
using (public.current_user_role() in ('owner', 'admin'))
with check (public.current_user_role() in ('owner', 'admin'));
