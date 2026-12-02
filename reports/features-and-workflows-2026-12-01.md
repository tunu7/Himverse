# Himverse.AI: features and workflows

- Date: 2026-12-01
- Basis: the repository (routes, migrations, product docs, task reports). Not checked against the live
  production site. Scope source of truth: [MVP_SCOPE](../docs/product/MVP_SCOPE.md).

## 1. What the product is

An AI-assisted tourism platform for the Himalayas, launching in **Arunachal Pradesh**. Travellers discover
listings from verified local partners, generate AI itineraries built **only from our own database**, and
book them. A priced listing is confirmed instantly when there is room.

One Next.js 16 app on Vercel (region `bom1`) and one Supabase project (Postgres, Auth, Row Level
Security, `pg_cron`). Production runs with sample content (10 partners, 16 experiences).

## 2. Account types

One type per account, fixed at sign-up and enforced in the database.

| Account | Area | In short |
| --- | --- | --- |
| Traveller | Public site | Browse, plan with AI, book, pay deposits |
| Partner (`provider` in code) | `/provider` | Manage the business, listings, dates and bookings |
| Admin | `/admin` | Verify partners, curate, moderate, oversee bookings, payments and users |

Admin and partner accounts can never book.

## 3. Features

### 3.1 Public site and discovery

| Feature | Pages |
| --- | --- |
| Home page | `/` |
| Destinations: search, region filter, detail page with its experiences | `/destinations`, `/destinations/[slug]` |
| Experiences: search, region, category, budget, duration, sort, pagination, shareable URLs | `/experiences`, `/experiences/[slug]` |
| Guides, stays (one room type), transport (vehicle hire) | `/guides`, `/stays`, `/transport` |
| Privacy policy and terms (legal review pending) | `/privacy`, `/terms` |

Only published listings of **verified** partners at published destinations are shown. Every page has
loading, empty ("clear all filters"), not-found and error-with-retry states.

### 3.2 Accounts and sign-in

| Feature | Status |
| --- | --- |
| Email and password sign-up, email confirmation and resend | Built |
| Google sign-in | Built |
| Forgot / reset password, change password | Built |
| Two-step login (TOTP authenticator app), required for partners and admins | Built (`/mfa/setup`, `/mfa/verify`) |
| Welcome page after sign-up | Built |
| Account settings and self-serve account deletion (clears name, phone and note from bookings) | Built |
| Per-visitor request limits and sign-in attempt limits | Built |
| Phone sign-in with SMS codes | Built, **off** until an SMS provider and DLT registration exist |

### 3.3 AI itineraries (travellers)

| Feature | Notes |
| --- | --- |
| Generate a plan | Start date or month, length, group size, budget band, interests, pace, constraints (mobility, diet, altitude) |
| Day-by-day plan | Experiences, stays, transport and guides, each linked to its listing page and labelled as AI-suggested |
| Refine | Free-text changes ("less driving", "add a monastery") create a new version |
| Regenerate and version history | Earlier versions stay viewable |
| Only bookable items | Priced listings from partners taking bookings; experiences only on days with open seats for the group (uncommitted change, 2026-11-20) |
| Switchable AI provider | Ollama (Cloud in production) or Vercel AI Gateway, chosen by `AI_PROVIDER` |

Pages: `/itineraries`, `/itineraries/new`, `/itineraries/[id]`.

### 3.4 Booking (travellers)

| Feature | Notes |
| --- | --- |
| Instant booking | Priced listings confirm at once at the listed price if there is room |
| Experiences | Only on dates the partner published, with seat limits |
| Guides, stays, transport | A date range and a quantity (guides, rooms, vehicles); stays up to 30 nights, others up to 14 days |
| Book whole trip | Books every item of an itinerary on its day; each item succeeds or fails on its own |
| Unpriced listings | Stay a request: the partner sets a total, the traveller accepts or cancels within 48 h |
| Cancellation | Requests any time; confirmed bookings up to 24 h before the start |
| Contact phone | Required per booking and shared with the partner; the account email never is |
| My bookings and in-app alerts | `/bookings`, `/bookings/[id]`; partner contact shown once confirmed |
| Safe retries | Every booking action uses an idempotency key, so double clicks do not double-book |
| Limits | 30 bookings an hour, 60 a day, 40 awaiting a response, 1–20 people per booking |

### 3.5 Payments

| Feature | Notes |
| --- | --- |
| 50% online deposit via Razorpay | Due within 1 hour of an instant booking (24 h after a partner confirms a request) |
| Auto-cancel unpaid bookings | The place is freed for others |
| Refunds by timing | 7+ days before: full; 7 days to 24 h: 50%; partner or system cancellation: full; late or duplicate payment: full |
| Partner payouts | Manual, recorded by an admin; the other 50% is paid to the partner on the day |
| Status | **Off** until an admin turns deposits on; Razorpay **Test Mode** until the go-live gate |

### 3.6 Partner portal (`/provider`)

| Feature | Pages |
| --- | --- |
| Onboarding: business profile and verification details | `/provider/business` |
| Dashboard by service type: "What do you offer?" before the first listing, then a card per type (online listings, published, total, confirmed bookings in the next 30 days) | `/provider` |
| Listings of four types: experience, guide, stay, transport, grouped by type | `/provider/listings`, `/provider/listings/[id]` |
| Publish and close experience dates, with seat counts | Listing page |
| Online / offline switch per listing and per type (e.g. homestay closed for the season) | Dashboard, listings |
| Bookings: new instant bookings flagged for 48 h, cancel with a reason, price or decline unpriced requests | `/provider/bookings`, `/provider/bookings/[id]` |
| Account, password and two-step login | `/provider/account` |

Unverified partners cannot publish listings.

### 3.7 Admin console (`/admin`)

| Feature | Page |
| --- | --- |
| Overview | `/admin` |
| Partner verification (approve, reject, suspend) | `/admin/providers` |
| Destinations | `/admin/destinations` |
| Listing moderation (publish / unpublish) | `/admin/experiences` |
| Bookings oversight | `/admin/bookings` |
| Payments: deposits on/off, refunds, partner payouts | `/admin/payments` |
| Users | `/admin/users` |
| Admin account and two-step login | `/admin/account` |

All admin actions are audit-logged.

### 3.8 Behind the scenes

| Feature | Where |
| --- | --- |
| Row Level Security on every table | `supabase/migrations/` |
| Booking sweep every 15 min: expires stale requests, completes past bookings | `pg_cron` |
| Unpaid-deposit cancellation every 5 min | `pg_cron` |
| Hourly pruning of request-limit records | `pg_cron` |
| Daily payments job: sends refunds, reconciles missed webhooks (03:30 UTC) | Vercel Cron, `/api/cron/payments` |
| Razorpay webhook | `/api/webhooks/razorpay` |
| Health check | `/api/health` |
| Automated accessibility checks (WCAG 2.1 AA) | E2E tests |

## 4. Workflows

### 4.1 Traveller journey

```mermaid
flowchart LR
  A[Browse destinations<br/>and listings] --> B[Sign up / sign in]
  B --> C[Generate AI itinerary]
  C --> D{Happy with it?}
  D -- No --> E[Refine or regenerate<br/>new version] --> D
  D -- Yes --> F[Book whole trip<br/>or single listing]
  A --> F
  F --> G{Priced and room?}
  G -- Yes --> H[Confirmed]
  G -- Full --> X[Refused with a message]
  G -- Unpriced --> R[Request to partner]
  H --> P{Deposits on?}
  P -- Yes --> Q[Pay 50% within 1 h] --> T[Trip]
  P -- No --> T
  T --> Z[Completed after the date]
```

### 4.2 AI itinerary pipeline

1. **Validate** the trip preferences (Zod).
2. **Retrieve** candidates from our database with plain queries: priced listings of partners that are
   verified and online; experiences only with open dates that have room for the whole group.
3. **Compose**: the model receives short aliases, never IDs, prices or dates it could invent, and returns a
   day-by-day plan.
4. **Check**: schema validation, then grounding (every alias maps to a real listing; experiences only on
   their open days).
5. **Repair once**: on failure the errors go back to the model for one retry; if it still fails, nothing
   is saved and the traveller sees a retry option.
6. **Save** as an immutable version, stored apart from curated data. Refine and regenerate add versions.

Prices shown in a plan are indicative. Only a booking confirms anything.

### 4.3 Booking lifecycle

```mermaid
stateDiagram-v2
  [*] --> confirmed: priced listing, room available (instant)
  [*] --> requested: unpriced listing
  requested --> confirmed: partner sets total (traveller accepts if >10% over estimate or no estimate)
  requested --> declined: partner declines with a reason
  requested --> cancelled: traveller cancels
  requested --> expired: no answer within 48 h
  confirmed --> cancelled: traveller (≥24 h before), partner (with reason), or system (unpaid deposit)
  confirmed --> completed: after the date
```

Capacity is checked under a database lock at booking, so a date cannot be overbooked.

### 4.4 Payment flow (when deposits are on)

1. Booking is confirmed; a 50% deposit is due (1 h for instant bookings).
2. The traveller pays through Razorpay Checkout.
3. The Razorpay webhook records the payment; the daily job reconciles any webhook that was missed.
4. Unpaid after the deadline: the system cancels the booking and frees the place.
5. On cancellation the refund tier is applied; the daily job sends refunds.
6. An admin records the manual payout to the partner.

### 4.5 Partner workflow

1. Sign up as a tourism partner and set up two-step login.
2. Fill in the business profile and verification details; wait for admin verification.
3. Choose what the business offers and add listings (experience, guide, stay, transport).
4. Publish experience dates; keep listings online (bookable and usable by the AI) or switch them offline.
5. Watch for new instant bookings (flagged for 48 h); price or decline unpriced requests; cancel with a
   reason if needed (full deposit refund to the traveller).
6. Receive the deposit share by manual payout and the balance from the traveller on the day.

### 4.6 Admin workflow

1. Review partner submissions; verify, reject or suspend.
2. Curate destinations; publish or unpublish listings.
3. Oversee bookings and users.
4. Turn deposits on or off; process refunds; record partner payouts.

## 5. Not built or not yet live

- **Off:** online deposits (Test Mode), phone sign-in (needs an SMS provider).
- **Not in MVP:** reviews and ratings, email or SMS notifications, regions beyond Arunachal Pradesh,
  third-party inventory (flights, buses, hotel aggregators), mobile apps, rescheduling (cancel and rebook).
- **Before launch** ([RELEASE_CHECKLIST](../docs/operations/RELEASE_CHECKLIST.md)): Sentry, email
  notifications (needs a domain), CAPTCHA, a staging environment, legal review, removal of sample content.
- **Open product questions:** partner verification process, Inner Line Permit support, AI cost ceiling,
  languages and currency, platform commission, late-cancellation and no-show rules.
