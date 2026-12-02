-- Every published listing has a price (migration 20261201153507), so every new
-- booking is confirmed instantly instead of waiting for the partner.
begin;
create extension if not exists pgtap with schema extensions;

select plan(7);

insert into auth.users (id, email, aud, role, raw_user_meta_data) values
  ('fa111111-1111-4111-8111-111111111111', 'price.traveller@example.test', 'authenticated', 'authenticated', '{"account_type":"traveller"}'),
  ('fa222222-2222-4222-8222-222222222222', 'price.partner@example.test', 'authenticated', 'authenticated', '{"account_type":"partner"}');
insert into public.providers (id, slug, display_name, status, verified_at)
values ('fa000000-0000-4000-8000-000000000001', 'price-provider', 'Price Provider', 'verified', now());
insert into public.provider_members (provider_id, user_id)
values ('fa000000-0000-4000-8000-000000000001', 'fa222222-2222-4222-8222-222222222222');
insert into public.destinations (id, slug, name, district, is_published)
values ('fa100000-0000-4000-8000-000000000001', 'price-town', 'Price Town', 'Tawang', true);

-- Database level ------------------------------------------------------------------
select throws_ok(
  $$ insert into public.experiences (provider_id, destination_id, slug, title, category, duration_minutes, price_from_minor, status)
     values ('fa000000-0000-4000-8000-000000000001', 'fa100000-0000-4000-8000-000000000001', 'price-none', 'No price', 'culture', 60, null, 'published') $$,
  '23514', null, 'a listing without a price cannot be published');
select lives_ok(
  $$ insert into public.experiences (id, provider_id, destination_id, slug, title, category, duration_minutes, price_from_minor, status)
     values ('fa200000-0000-4000-8000-000000000001', 'fa000000-0000-4000-8000-000000000001', 'fa100000-0000-4000-8000-000000000001', 'price-draft', 'Draft walk', 'culture', 60, null, 'draft') $$,
  'a draft may still have no price');
insert into public.availability_slots (experience_id, starts_on, capacity)
values ('fa200000-0000-4000-8000-000000000001', private.today_ist() + 10, 10);

-- Partner (second step passed) ----------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"fa222222-2222-4222-8222-222222222222","role":"authenticated","aal":"aal2"}', true);
select throws_ok(
  $$ update public.experiences set status = 'published' where id = 'fa200000-0000-4000-8000-000000000001' $$,
  '23514', null, 'a partner cannot publish a listing without a price');
select lives_ok(
  $$ update public.experiences set price_from_minor = 60000, status = 'published' where id = 'fa200000-0000-4000-8000-000000000001' $$,
  'a partner publishes once the listing has a price');
select throws_ok(
  $$ update public.experiences set price_from_minor = null where id = 'fa200000-0000-4000-8000-000000000001' $$,
  '23514', null, 'a partner cannot remove the price of a published listing');

-- Traveller: the booking is confirmed straight away --------------------------------
select set_config('request.jwt.claims', '{"sub":"fa111111-1111-4111-8111-111111111111","role":"authenticated","aal":"aal1"}', true);
select is(
  (select booking_status from public.request_booking_on_date('fa200000-0000-4000-8000-000000000001', private.today_ist() + 10, 2, 0, '+91 98765 43210', '', gen_random_uuid())),
  'confirmed'::public.booking_status,
  'booking a priced listing is confirmed without the partner');
select is(
  (select estimated_total_minor from public.bookings where experience_id = 'fa200000-0000-4000-8000-000000000001'),
  120000::bigint,
  'at the listed price for the party');

select * from finish();
rollback;
