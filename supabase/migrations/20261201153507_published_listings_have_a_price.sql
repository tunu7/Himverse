-- Every published listing has a price (owner decision 2026-12-01; ADR-0004
-- amendment "every listing has a price").
--
-- A priced listing is confirmed the moment it is booked (private.instant_confirm);
-- an unpriced one could only become a request that waits for the partner. With
-- this constraint, every new booking (single or "Book whole trip") is confirmed
-- instantly when there is room.
--
-- Expand -> contract: the app already requires a price in the partner forms and
-- refuses to publish an unpriced listing, so deploy the app first, then apply
-- this migration.
--
-- Data: a published listing without a price goes back to draft; its partner adds
-- a price and publishes it again. Its existing bookings are unaffected, and the
-- request / price-approval functions stay for requests already in the system.

update public.experiences
set status = 'draft'
where status = 'published' and price_from_minor is null;

alter table public.experiences
  add constraint experiences_published_has_price
  check (status <> 'published' or price_from_minor is not null);
