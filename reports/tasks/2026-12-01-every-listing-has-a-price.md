# Task Report: every listing has a price, so bookings never wait for a partner

- Date: 2026-12-01
- Author: Claude (agent)
- Branch / commit: main / uncommitted (includes the uncommitted 2026-11-20 itinerary change)

## Objective and scope

Owner decision 2026-12-01: travellers book directly, including several items at once from an AI
itinerary, with no partner approval. Priced listings already confirmed instantly (ADR-0004 amendment
2026-10-29); the only remaining wait was for listings without a price.

Acceptance criteria:

1. A partner can't add or save a listing without a price (whole rupees, at least ₹1).
2. A listing without a price can't be published, in the app and in the database.
3. AI plans include only priced listings, and experiences only on days that are open with room for the
   group, in the app (2026-11-20 change) and in the database.
4. Requests already in the system keep their pricing, acceptance and decline flow.

## Summary of implementation

- **Forms:** `priceFromRupees` is required in `newExperienceSchema` and `listingSchema`; blank, 0,
  decimals and non-numbers are refused. Both partner forms label it "Price (₹)", `required`, `min=1`.
- **Publish:** `setExperienceStatus` refuses an unpriced listing ("Add a price before publishing this
  listing.").
- **Migration `20261201153507_published_listings_have_a_price`:** moves any published unpriced listing
  to draft, then adds `experiences_published_has_price`
  (`status <> 'published' or price_from_minor is not null`).
- **Migration `20261201153733_itinerary_items_bookable_on_their_day`:** a `before insert` trigger on
  `itinerary_items` refuses an item without a price, or an activity whose trip day
  (`preferences.startDate` + day − 1) has no open slot with room for the version's travellers. It raises
  55000 without the word "generation", which the app already reports as `SaveConflictError`.
- **Local seed:** the two unpriced demo experiences now have prices (picnic ₹550, hot springs ₹700).
- **Tests:** see below. Docs: ADR-0004 amendment, BOOKING_POLICY, MVP_SCOPE, USER_FLOWS,
  DATABASE_DESIGN, ITINERARY_GENERATION, CLAUDE.md.

## Files

| Change   | Path                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------- |
| Added    | `supabase/migrations/20261201153507_published_listings_have_a_price.sql`                                |
| Added    | `supabase/migrations/20261201153733_itinerary_items_bookable_on_their_day.sql`                          |
| Added    | `supabase/tests/published_listings_have_a_price.test.sql`                                               |
| Modified | `src/features/providers/schemas.ts`, `components/provider-forms.tsx`, `components/partner-forms.tsx`    |
| Modified | `src/server/providers/providers.ts`, `supabase/seed.sql`                                                |
| Modified | pgTAP: `account_deletion`, `booking_alerts`, `booking_price_approval`, `bookings`, `bookable`, `itineraries`, `security_review`, `security_review_phases_3_4`, `system_roles`, `two_step` |
| Modified | Unit: `tests/unit/schemas.test.ts`, `actions.test.ts`                                                   |
| Modified | E2E: `support.ts` (`legacyRequest`), `bookings`, `booking-alerts`, `discovery`, `listing-types`, `partner-services`, `provider-lifecycle` |
| Modified | Docs listed above                                                                                       |

## Architectural and database changes

One check constraint and one trigger (function in `private`, execute revoked from `public`, `anon`,
`authenticated`; `set search_path = ''`). No new table, policy, grant or dependency. `src/types/database.ts`
regenerated: no change.

## Security and migration implications

- No RLS changes. Partners are now refused by the database when publishing an unpriced listing directly
  through Supabase (pgTAP covers it with an aal2 partner session).
- **Data change:** the first migration moves any published unpriced listing to draft. Production sample
  content is all priced, so it should change nothing there; check before applying:
  `select id, title from public.experiences where status = 'published' and price_from_minor is null;`
- **Order:** deploy the app first, then apply both migrations (expand → contract). The trigger refuses
  plans an older app could still produce.
- **Test fixtures:** five pgTAP files that cover the old request and price-approval path drop the new
  constraint inside their own rolled-back transaction to recreate a listing published before today;
  `published_listings_have_a_price.test.sql` asserts the constraint itself. E2E creates such a request
  with owner SQL on the local stack (`legacyRequest`), as the database held it.

## Tests and commands executed

| Command                                          | Result (actual)                                                                       |
| ------------------------------------------------ | ------------------------------------------------------------------------------------- |
| `npm run db:test` before any change              | 24 files, 608 tests, PASS                                                             |
| `npx supabase db reset` + `npm run db:test`      | 25 files, 618 tests, PASS (7 new for prices, 3 new for the itinerary trigger)         |
| `npm run db:types`                               | No change to `src/types/database.ts`                                                  |
| format, lint, typecheck, unit tests              | Pass; lint 0 errors, 2 existing warnings (`tests/unit/payments.test.ts:199`); 447/447 |
| `npm run build`                                  | First run stopped with the Next.js `SecurityFatalError` upgrade notice; retry passed  |
| `npm run test:e2e` (clean Docker, 2026-12-02) | 75 passed, 5 failed in 3.8 min. Failed: 4 phone sign-in (phone login is off in local Supabase) and payments (server logs `EnvValidationError`: `payments.checkout_start_failed` and `security.rate_limit_unavailable`; the checkout needs `SUPABASE_SECRET_KEY` in the local env, which was not available to the test server; the booking and deposit-due steps before it passed). Earlier runs: partner account deletion and admin console also pass |

Environment: Docker Desktop's engine had been hung since 2026-11-16 and was restarted twice. The disk
had 319 MB free; the project's `.next` folder was cleared and, with the owner's approval, the npm cache
(`npm cache clean --force`), leaving 19 GB free.

## Open items and risks

1. **Next.js advisory:** the build reports a known vulnerability in the installed Next.js and
   recommends upgrading.
2. **E2E not fully green:** phone sign-in fails because phone login is off locally; payments fails at checkout because the local server's environment lacks the Supabase secret key. Neither touches this change, but neither was checked against a run without it. Rerun `npm run test:e2e -- tests/e2e/payments.spec.ts` once `SUPABASE_SECRET_KEY` (from `npx supabase status`) is in `.env.local`.
3. **Stays, transport and guides** are checked against fixed capacity, not free units per night; a full
   night is refused at booking and that item fails on its own in "Book whole trip".
4. **Race:** a date can fill between planning and saving (the save then reports "listings changed") or
   between saving and booking (that item is refused at booking).
5. Production is owner-operated: nothing was committed, pushed, migrated or deployed.
