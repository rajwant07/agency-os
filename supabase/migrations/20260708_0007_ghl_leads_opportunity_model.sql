alter table public.ghl_leads
add column if not exists lead_key text;

update public.ghl_leads
set lead_key = coalesce(nullif(ghl_opportunity_id, ''), ghl_contact_id)
where lead_key is null;

alter table public.ghl_leads
alter column lead_key set not null;

do $$
begin
  if exists (
    select 1
    from pg_constraint
    where conname = 'ghl_leads_client_id_ghl_contact_id_key'
  ) then
    alter table public.ghl_leads
      drop constraint ghl_leads_client_id_ghl_contact_id_key;
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'ghl_leads_client_id_lead_key_key'
  ) then
    alter table public.ghl_leads
      add constraint ghl_leads_client_id_lead_key_key unique (client_id, lead_key);
  end if;
end $$;
