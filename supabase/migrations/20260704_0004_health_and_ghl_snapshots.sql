alter table public.clients
  add column if not exists health_score numeric not null default 0;

alter table public.ghl_fdata
  add column if not exists snapshot_date date not null default current_date,
  add column if not exists estimated_revenue numeric not null default 0,
  add column if not exists source_location_id text;

do $$
begin
  if exists (
    select 1
    from pg_constraint
    where conname = 'ghl_fdata_client_name_key'
  ) then
    alter table public.ghl_fdata drop constraint ghl_fdata_client_name_key;
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'ghl_fdata_client_name_snapshot_date_key'
  ) then
    alter table public.ghl_fdata
      add constraint ghl_fdata_client_name_snapshot_date_key unique (client_name, snapshot_date);
  end if;
end $$;
