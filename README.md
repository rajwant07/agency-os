# Agency Dashboard OS

Phase 1 MVP scaffold for a secure, multi-client agency dashboard built with Next.js App Router, TypeScript, Tailwind, and Supabase.

## What is included

- Multi-client schema and RLS foundation in [supabase/migrations/20260704_0001_agency_dashboard_foundation.sql](/B:/Agency-%20OS/supabase/migrations/20260704_0001_agency_dashboard_foundation.sql:1)
- Follow-up GHL summary table migration in [supabase/migrations/20260704_0002_create_ghl_fdata.sql](/B:/Agency-%20OS/supabase/migrations/20260704_0002_create_ghl_fdata.sql:1)
- Live-project additive setup for `clients.ghl_location_id` and `ghl_fdata` in [supabase/migrations/20260704_0003_live_clients_ghl_setup.sql](/B:/Agency-%20OS/supabase/migrations/20260704_0003_live_clients_ghl_setup.sql:1)
- Demo seed data in [supabase/seed.sql](/B:/Agency-%20OS/supabase/seed.sql:1)
- Internal and client dashboard route shells under [app](/B:/Agency-%20OS/app:1)
- Supabase SSR auth foundation with middleware, login server action, and protected layouts
- Shared date, metrics, revenue, permissions, and demo data utilities under [lib](/B:/Agency-%20OS/lib:1)
- Backend-only GoHighLevel placeholder routes:
  - [app/api/ghl/sync/route.ts](/B:/Agency-%20OS/app/api/ghl/sync/route.ts:1)
  - [app/api/ghl/webhook/route.ts](/B:/Agency-%20OS/app/api/ghl/webhook/route.ts:1)
- Live creative reporting now reads from `ads_fdata`
- GHL summary reporting is designed to read from `ghl_fdata`
- Raw leads reporting expects `ghl_leads`; for older live projects, also run [supabase/migrations/20260708_0005_live_ghl_leads_setup.sql](/B:/Agency-%20OS/supabase/migrations/20260708_0005_live_ghl_leads_setup.sql:1)

## GoHighLevel architecture

- Legacy fallback supports one agency-wide private integration token in `GHL_PRIVATE_INTEGRATION_TOKEN`
- Preferred secure model stores each client's GHL location ID plus an encrypted per-client PI key in `client_ghl_integrations`
- Sync maps GHL payloads by `ghl_location_id`, never by client name
- Creative dashboards currently read the existing `ads_fdata` table by `client_name`
- GHL summary dashboards expect `ghl_fdata` with `client_name`, `total_leads`, `total_bookings`, and `conversion_rate`
- The current live Supabase `clients` table does not yet include `ghl_location_id`, so the additive SQL setup must be applied before `/api/ghl/sync` can fetch by location
- Frontend pages read from Supabase-backed tables only
- Browser code must never call GHL directly

## Local setup

1. Copy `.env.example` to `.env.local`
2. Fill in Supabase and GHL values
3. Install dependencies with `npm install`
4. Run `npm run dev`
5. Create at least one Supabase auth user and matching `profiles` row before testing protected routes
6. For per-client GHL tokens, set `GHL_TOKEN_ENCRYPTION_KEY` to a base64-encoded 32-byte key and use `node scripts/encrypt-ghl-token.mjs <token>` before saving encrypted values into Supabase

## Supabase setup

1. Apply the migration file in `supabase/migrations`
2. Run `supabase/seed.sql`
3. Create auth users and matching `profiles` rows
4. For the current live project shape, run `20260704_0003_live_clients_ghl_setup.sql` before testing GHL sync
5. If the agency leads page shows zeros while GHL sync counts leads, run `20260708_0005_live_ghl_leads_setup.sql` and sync again
6. For per-client GHL tokens, run `20260708_0006_client_ghl_integrations.sql` and populate `client_ghl_integrations`

## Remaining TODOs

- Replace demo data reads with server-side Supabase queries
- Add webhook signature validation using `GHL_WEBHOOK_SECRET`
- Add scheduled sync orchestration or Supabase Edge Functions for recurring GHL ingestion
