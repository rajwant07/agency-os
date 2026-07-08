-- Use this after running:
-- supabase/migrations/20260708_0006_client_ghl_integrations.sql
--
-- 1. Generate a 32-byte base64 key once and store it only in backend env:
--    GHL_TOKEN_ENCRYPTION_KEY=
--
-- 2. Encrypt each client's raw PI token locally:
--    node scripts/encrypt-ghl-token.mjs "pit-xxxxx"
--
-- 3. Paste the encrypted JSON string into ghl_token_encrypted below.

insert into public.client_ghl_integrations (
  client_id,
  ghl_location_id,
  ghl_token_encrypted,
  token_hint,
  is_active,
  notes
)
values
  (
    'REPLACE_CLIENT_UUID',
    'REPLACE_GHL_LOCATION_ID',
    'REPLACE_ENCRYPTED_GHL_TOKEN_JSON',
    'Last 6: abc123',
    true,
    'Optional notes'
  )
on conflict (client_id) do update
set
  ghl_location_id = excluded.ghl_location_id,
  ghl_token_encrypted = excluded.ghl_token_encrypted,
  token_hint = excluded.token_hint,
  is_active = excluded.is_active,
  notes = excluded.notes,
  updated_at = now();
