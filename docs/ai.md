# Gemini AI features

CollabOS uses Gemini only from server-side modules under `src/lib/ai` and server actions. No `GEMINI_API_KEY` or model call is exposed to a client component.

## Configuration

Copy `.env.example` to `.env.local` and set:

```bash
GEMINI_API_KEY=your-key
GEMINI_MODEL=gemini-2.5-flash
GEMINI_TIMEOUT_MS=20000
```

The integration uses Gemini `generateContent` with `responseMimeType: application/json` and `responseJsonSchema`, then validates the returned JSON again with Zod. API errors are normalized into configuration, rate-limit, upstream, or invalid-output failures. Rate limits and transient failures receive one bounded retry; requests have an abort timeout.

## Features

- `generateCampaignDraft` creates a reviewable campaign draft. It never publishes. AI-created drafts are marked in the database and `publish_campaign` rejects them until a brand calls `approve_ai_campaign`.
- `rankCreators` is deterministic and transparent. It combines niche, audience location, platform, engagement, budget, authenticity, and verified historical performance. Each result includes a breakdown, evidence provenance, and explanation. It never automatically rejects or penalizes a creator.
- `askCampaignAssistant` uses only the supplied campaign context and must identify missing information rather than inventing metrics or completed actions.
- `improveCreatorProfile` produces optional copy suggestions and a `claimsToVerify` list; it must not invent audience, client, or performance claims.

Responses are cached in a short-lived in-process cache keyed by model and prompt. This cache is an optimization only; it is not a source of truth and should be replaced with a shared cache if horizontally scaling AI-heavy traffic.

## Testing

The matching engine has deterministic tests in `src/lib/ai/matching.test.ts`. They verify multi-signal ranking, provenance handling, and the non-automatic nature of recommendations:

```bash
npm test
```

Gemini calls are intentionally not made in unit tests. Add a separately opt-in integration test only in a protected environment with a real key and a strict spend limit.
