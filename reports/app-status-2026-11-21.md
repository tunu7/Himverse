# Himverse.AI: what the app is doing (status report)

- Date: 2026-11-21
- Basis: the repository (code, migrations, docs) and checks run in this session. Nothing here was
  observed on the live production site, which I cannot query.

## 1. What it is

An AI-assisted Himalayan tourism platform. Launch region: Arunachal Pradesh. Travellers discover
listings from verified local partners, generate AI itineraries built only from our own database, and
book them. One Next.js 16 app on Vercel plus one Supabase project (Postgres, Auth, RLS, `pg_cron`).

## 2. What each kind of user can do today

| User | Can do |
| --- | --- |
| Visitor / traveller | Browse destinations, experiences, guides, stays and transport; sign up (email, Google; phone sign-in built but off); generate and refine AI itineraries; book a single listing or a whole trip; cancel; see bookings and in-app alerts; delete their account |
| Partner | Onboard and get verified; add listings of four types; publish or close experience dates; switch listings online/offline (per listing or per type); see and cancel bookings; price or decline unpriced requests; see payment totals; two-step login |
| Admin | Verify partners; publish or unpublish content; manage users and bookings; switch deposits on/off; handle refunds; record partner payouts; all actions audit-logged; two-step login |

Admin and partner accounts can never book. One role per account.

## 3. How the main flows work

1. **Discovery:** public pages read only published listings of verified partners.
2. **AI itinerary:** trip preferences -> deterministic retrieval from our database -> the model composes a
   plan using aliases only (never IDs, prices or dates) -> schema check -> grounding checks -> one repair
   attempt -> saved as an immutable version. Refining creates a new version.
3. **Booking:** a priced listing is confirmed instantly if there is room (capacity checked under a lock).
   An unpriced listing stays a request: the partner sets a total, the traveller accepts within 48 h.
   "Book whole trip" books every item in an itinerary; each succeeds or fails on its own.
4. **Payments:** optional 50% Razorpay deposit, due within 1 hour of an instant booking, otherwise the
   booking is cancelled. Refund tiers apply. Off until an admin enables it; Test Mode until go-live.
5. **Background jobs:** `pg_cron` expires stale requests, completes past bookings and cancels unpaid
   deposits; a daily Vercel Cron sends refunds and reconciles missed payment webhooks.

## 4. Changed in this session (uncommitted)

**AI itineraries now only contain items that can be booked instantly.**

- Retrieval keeps only priced listings (all four types) and, for experiences, only dates with room for the
  whole group.
- The prompt (`itinerary-v5`) tells the model each experience's open days; the validator rejects an
  experience scheduled on a closed day.
- Result: every item in a generated plan can be booked at once with "Book whole trip", without waiting for
  a partner. Booking still re-checks capacity, so a date that fills in between is refused.
- Details: `reports/tasks/2026-11-20-itinerary-only-instantly-bookable.md`.

## 5. Health checks run in this session

| Check | Result |
| --- | --- |
| Lint | 0 errors, 2 existing warnings (`tests/unit/payments.test.ts:199`) |
| Typecheck | Passes |
| Unit tests | 445 of 445 pass |
| Build | Passes, but the first run of each session stops with a Next.js `SecurityFatalError` advisory and passes on retry |
| `npm run verify` | Fails at `format:check` on the untracked `supabase/sample-content/seed-and-link.mjs` |
| `npm audit --omit=dev` | `undici`: 1 critical and 1 high vulnerability; `npm audit fix` is available (not applied) |
| Database tests (pgTAP) | **Not run**: Docker's engine does not respond |
| End-to-end tests | **Not run** |
| Live-model itinerary run | **Not run** (unit tests use a mock model) |

## 6. Not built or not ready for launch

- Not in MVP: reviews, email/SMS notifications, other regions.
- Release checklist: Sentry, email (needs a domain), CAPTCHA, staging, legal review, removing the 10 sample
  partners and 16 sample experiences.
- Payments are off and in Test Mode. Phone sign-in is off until an SMS provider is set up.

## 7. Open items and risks

1. **Database backstop for the new rule is not written.** Without it, only app code enforces "priced and
   open on that day". Adding it needs Docker working, so existing pgTAP fixtures (for example the unpriced
   picnic in `supabase/tests/itineraries.test.sql`) can be updated and verified.
2. **Stays, transport and guides** are checked for price and fixed capacity, not free units per night.
3. **Dependency advisory:** the `undici` vulnerabilities and the Next.js advisory notice should be reviewed.
4. **Format:** the two untracked sample-content scripts are not committed; one fails the format check.
5. **Production is owner-operated:** no migrations, deploys or env changes were made or pushed.
