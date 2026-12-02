-- AI itineraries contain only items that can be booked instantly (owner decision
-- 2026-12-01; ADR-0004 amendment "every listing has a price"; prompt itinerary-v5).
--
-- The app already plans only priced listings, and experiences only on days the
-- partner published with room for the whole group. This trigger is the database
-- backstop for the same rule, so "Book whole trip" never meets an item that would
-- wait for a partner or a day that is closed:
--   * every item has a price (published listings always do now, see
--     20261201153507_published_listings_have_a_price);
--   * an activity (experience) falls on an open published date, on the item's
--     own trip day, with room for the version's travellers.
-- Stays, transport and guides are checked against capacity by
-- save_itinerary_version (unchanged).
--
-- Items are written only by public.save_itinerary_version; the errors use 55000
-- without the word "generation", which the app reports as "listings changed"
-- (SaveConflictError). Expand -> contract: deploy the app (itinerary-v5) first.
-- Existing itinerary versions are not touched.

create function private.check_itinerary_item_bookable()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_travelers integer;
  v_start date;
begin
  if new.price_snapshot_minor is null then
    raise exception 'a planned listing has no price' using errcode = '55000';
  end if;

  if new.item_kind = 'activity' then
    select v.travelers, (v.preferences ->> 'startDate')::date
    into v_travelers, v_start
    from public.itinerary_versions v
    where v.id = new.version_id;

    if v_start is null or not exists (
      select 1
      from public.availability_slots s
      where s.experience_id = new.experience_id
        and s.starts_on = v_start + (new.day_number - 1)
        and s.status = 'open'
        and s.capacity - s.seats_confirmed >= v_travelers
    ) then
      raise exception 'an experience is planned on a day it is not open' using errcode = '55000';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function private.check_itinerary_item_bookable() from public, anon, authenticated;

create trigger itinerary_items_bookable_on_their_day
  before insert on public.itinerary_items
  for each row execute function private.check_itinerary_item_bookable();
