# Task Report: AI itineraries contain only items that can be booked instantly

- Date: 2026-11-20
- Author: Claude (agent)
- Branch / commit: main / uncommitted

## Objective and scope

Owner request: a traveller books an AI itinerary directly, without waiting for a partner to confirm, and
the AI only plans what is open to book.

Acceptance criteria:

1. Every item the planner can offer is priced (priced listings confirm instantly; unpriced ones stay requests).
2. An experience is scheduled only on a trip day on which the partner has an open date with room for the group.
3. The model is told those days; a plan that breaks the rule is rejected and repaired or fails (nothing saved).

Out of scope (see Open items): a database-level backstop for the same rules; free-capacity checks for
stays, transport and guides per night; any change to the booking functions (they already confirm instantly).

## Summary of implementation

The booking path already confirms priced listings instantly and "Book whole trip" books every item.
The gap was in the planner: unpriced listings could be planned (they become partner requests), and an
experience was only required to have _some_ open date in the trip window, not on the day it was scheduled.

- Retrieval keeps only priced listings (all four types) and, for experiences, reads each open date's
  `capacity - seats_confirmed`; it keeps dates with room for the whole group (`openDates`) and drops an
  experience with none. The budget filter no longer lets unpriced experiences through.
- The prompt (now `itinerary-v5`) lists `openOnDays` per experience and tells the model to use only those days.
- The validator rejects an experience on a day outside `openDates`, with an error naming the open days (used by the repair attempt).

## Files

| Change   | Path                                                                                                                | Notes                                             |
| -------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Modified | `src/server/itineraries/retrieval.ts`, `schemas.ts`, `preferences.ts`, `prompt.ts`, `validate.ts`                   | As above                                          |
| Modified | `tests/unit/itinerary-fixtures.ts`, `itinerary-retrieval.test.ts`, `itinerary-core.test.ts`, `itinerary-pipeline.test.ts` | New cases; two expectations changed on purpose (prompt version v5; budget filter is now a plain `lte`) |
| Modified | `docs/ai/ITINERARY_GENERATION.md`, `docs/ai/AI_ARCHITECTURE.md`                                                     | Rules and prompt version                          |

## Architectural and database changes

None to the schema. No migration. No new dependency.

## Security and migration implications

No RLS or secret changes. Slots are read through the existing anonymous policy (open, upcoming, public
experiences). AI output remains untrusted: aliases only, validated and re-checked before saving.
The save RPC is unchanged, so it does not itself enforce price or date (see Open items).

## Tests and commands executed

| Command                                                  | Result (actual)                                                                                   |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `npx prettier --check src tests docs/ai`                 | All files use Prettier code style                                                                 |
| `npm run lint`                                           | 0 errors, 2 existing warnings (`tests/unit/payments.test.ts:199`)                                 |
| `npm run typecheck`                                      | Passed                                                                                            |
| `npm run test`                                           | 31 files, 445 tests passed (442 before; 3 added)                                                  |
| `npm run build`                                          | First run stopped with a Next.js `SecurityFatalError` advisory notice; the retry passed (exit 0)  |
| `npm run verify`                                         | Not green as a whole: `format:check` fails on the untracked `supabase/sample-content/seed-and-link.mjs` (not part of this change) |
| `npm run db:test`, `npm run test:e2e`                    | **Not run** (Docker not responding; E2E needs a fresh build and was not run)                      |

## Open items and risks

1. **Database backstop not added.** A trigger on `itinerary_items` would make the database refuse an unpriced
   item or an off-date experience even if app code is wrong. It would break existing pgTAP fixtures
   (for example `unpriced-picnic` in `supabase/tests/itineraries.test.sql`, which asserts unpriced items are
   counted), and could not be verified without Docker, so it was left out. It needs `npm run db:test`.
2. **Stays, transport and guides** are checked against static capacity and price only, not free units per
   night. A night that is already full is refused at booking (`listing_has_capacity` under a lock), and
   that item then fails on its own in "Book whole trip".
3. **Race:** a date can fill between generating and booking; booking re-checks and refuses it.
4. Candidates are limited to 40 experiences before the seat filter, so a heavily booked area may offer fewer.
5. Older stored itineraries may contain unpriced items; they are unchanged.
