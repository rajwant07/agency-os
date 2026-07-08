insert into public.clients (id, name, industry, status, ghl_location_id, timezone)
values
  ('11111111-1111-1111-1111-111111111111', 'TintLab', 'Automotive Restyling', 'active', 'abc123', 'America/Chicago'),
  ('22222222-2222-2222-2222-222222222222', 'Ceramic Pro Client', 'Ceramic Coating', 'active', 'xyz789', 'America/Chicago'),
  ('33333333-3333-3333-3333-333333333333', 'Detailing Client', 'Auto Detailing', 'active', 'det555', 'America/Chicago')
on conflict (id) do nothing;

insert into public.creative_assets (id, client_id, video_name, date_assigned, final_file_url, campaign_name, platform, creative_type, status)
values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '11111111-1111-1111-1111-111111111111', 'Tesla Heat Pain Point Ad', '2026-07-01', 'https://example.com/final/tesla-heat', 'Summer Tint Push', 'Meta', 'UGC', 'active'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '11111111-1111-1111-1111-111111111111', 'Nano Ceramic Tint Offer Ad', '2026-07-02', 'https://example.com/final/nano-offer', 'Nano Offer', 'Meta', 'Offer', 'active'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', '22222222-2222-2222-2222-222222222222', 'Ceramic Coating Gloss Ad', '2026-06-28', 'https://example.com/final/gloss', 'Gloss Campaign', 'Meta', 'UGC', 'active'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', '33333333-3333-3333-3333-333333333333', 'Dirty Interior Detail Ad', '2026-06-25', 'https://example.com/final/interior', 'Interior Cleanup', 'Meta', 'Before/After', 'active')
on conflict (id) do nothing;

insert into public.creative_performance (id, client_id, creative_id, campaign_name, date, clicks, spend, actions_lead, ctr, cpc)
values
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'Summer Tint Push', '2026-07-03', 42, 130, 5, 2.4, 3.1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'Nano Offer', '2026-07-02', 61, 180, 7, 2.9, 2.95),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', '22222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 'Gloss Campaign', '2026-07-01', 38, 150, 4, 2.1, 3.95),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb4', '33333333-3333-3333-3333-333333333333', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'Interior Cleanup', '2026-06-29', 27, 96, 3, 1.8, 3.56)
on conflict (id) do nothing;

insert into public.ghl_leads (id, client_id, ghl_contact_id, ghl_opportunity_id, lead_name, email, source, campaign_name, status, tags, lead_created_at)
values
  ('cccccccc-cccc-cccc-cccc-ccccccccccc1', '11111111-1111-1111-1111-111111111111', 'c-1', 'o-1', 'Sam Rivera', 'sam@example.com', 'Meta', 'Summer Tint Push', 'booked', '{"299 tint"}', '2026-07-02T10:00:00Z'),
  ('cccccccc-cccc-cccc-cccc-ccccccccccc2', '11111111-1111-1111-1111-111111111111', 'c-2', 'o-2', 'Mia Chen', 'mia@example.com', 'Meta', 'Nano Offer', 'booked', '{"499 ceramic"}', '2026-07-02T12:00:00Z'),
  ('cccccccc-cccc-cccc-cccc-ccccccccccc3', '11111111-1111-1111-1111-111111111111', 'c-3', null, 'Joel Kim', 'joel@example.com', 'Google', 'Nano Offer', 'lead', '{"299 tint"}', '2026-07-03T12:30:00Z'),
  ('cccccccc-cccc-cccc-cccc-ccccccccccc4', '11111111-1111-1111-1111-111111111111', 'c-4', 'o-4', 'Ana Patel', 'ana@example.com', 'Meta', 'Nano Offer', 'booked', '{"tint nano 299"}', '2026-07-03T15:15:00Z')
on conflict (id) do nothing;

insert into public.ghl_bookings (id, client_id, ghl_contact_id, ghl_opportunity_id, booking_status, appointment_date, booked_at, pipeline_stage, tags)
values
  ('dddddddd-dddd-dddd-dddd-ddddddddddd1', '11111111-1111-1111-1111-111111111111', 'c-1', 'o-1', 'booked', '2026-07-05T16:00:00Z', '2026-07-02T10:30:00Z', 'Booked', '{"299 tint"}'),
  ('dddddddd-dddd-dddd-dddd-ddddddddddd2', '11111111-1111-1111-1111-111111111111', 'c-2', 'o-2', 'booked', '2026-07-06T18:00:00Z', '2026-07-02T12:15:00Z', 'Booked', '{"499 ceramic"}'),
  ('dddddddd-dddd-dddd-dddd-ddddddddddd3', '11111111-1111-1111-1111-111111111111', 'c-4', 'o-4', 'booked', '2026-07-07T19:00:00Z', '2026-07-03T15:30:00Z', 'Booked', '{"tint nano 299"}')
on conflict (id) do nothing;

insert into public.revenue_rules (id, client_id, tag_name, revenue_value, service_name, is_active)
values
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee1', null, '499 ceramic', 499, 'Ceramic Coating', true),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee2', null, '299 tint', 299, 'Window Tint', true),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee3', null, 'tint nano 299', 299, 'Nano Ceramic Tint', true),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee4', null, '349 detail', 349, 'Detailing', true),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee5', null, '75 deposit', 75, 'Deposit', true)
on conflict (id) do nothing;
