# AI Architecture

Status: implemented (ADR-0003, ADR-0006). Providers: Vercel AI Gateway, Ollama (local), test mock.

## Principle: our database is the source of truth

The model **composes and explains**; it does not supply facts. Places, experiences, providers, prices,
availability and booking status come from our database. The model receives candidate items with IDs and
returns a plan that references those IDs.

## Components (implemented, `src/server/itineraries/`)

See [ITINERARY_GENERATION](ITINERARY_GENERATION.md) for the module map and checks, and
[ADR-0003](../decisions/ADR-0003-AI-ITINERARY-GENERATION.md) for the decisions.

1. **Input schema:** validated trip preferences.
2. **Retriever:** deterministic SQL filters over public, **bookable** catalogue data (`accepts_bookings`; experiences with an open
   published date during the trip; region, interests, duration,
   budget), plus bookable stays, transport and guides at the candidate destinations that fit the group. Semantic search only via a future ADR.
3. **Prompt builder:** versioned (`itinerary-v5`, which spells out the answer schema and each experience's open days), stored with each version. Records appear as aliases;
   traveller text is fenced as data.
4. **Model client:** the `ItineraryModel` interface. One AI SDK 7 adapter serves the Vercel AI Gateway and
   Ollama (free local models), and there is a deterministic test mock. `AI_PROVIDER` and
   `AI_ITINERARY_MODEL` choose the backend and model (ADR-0006). The output schema sent to the model
   is narrowed to each request. Timeout, bounded retries, capped output.
5. **Output validator:** Zod schema `itinerary.v3` (days with activities and an optional stay, transport leg and guide).
6. **Grounding check:** aliases, dates, capacity, multi-day items and budget from database prices, plus
   the save RPC's visibility re-check.
7. **Persistence:** immutable itinerary versions and items, separate from curated data. A generation log
   records model, prompt version, latency, tokens and outcome (no prompt text).

## Safety rules

- AI output never writes to curated tables and is never shown as availability, price guarantee or booking.
- The model gets no tools that mutate data. If tool use is added, tools are read-only and authorization-scoped.
- Prompt injection: catalogue content and user text are data; validation + grounding limit impact even if
  the model is manipulated.
- Rate-limit generation per user; cap tokens per request; track cost.
- Do not send unnecessary personal data to the provider; check the provider's data retention terms.

## Decided (ADR-0003)

- **Provider:** switchable by `AI_PROVIDER` (ADR-0006). Production: Ollama Cloud, `gpt-oss:120b`.
  Local: Ollama (`himverse-planner`). Also supported: Vercel AI Gateway (`anthropic/claude-sonnet-5.5`).
- **Results:** complete, validated results are returned (no partial streaming).
- **Limits:** 10 generations per hour and 30 per day per user, reserved atomically before the model
  call; a platform-wide daily cap and a kill switch (Phase 5); output tokens capped per request.

## Open questions

- Ollama Cloud quota and concurrency limits at launch traffic; cost ceiling per itinerary.
- Language support for prompts and outputs (English only today).
- Data-retention terms of the production model provider (Ollama Cloud).
