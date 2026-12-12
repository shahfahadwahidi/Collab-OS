# OpenAI AI features

CollabOS uses OpenAI's official TypeScript SDK and Responses API only from server-side modules under `src/lib/ai` and server actions. The API key is never read by browser code or exposed through a `NEXT_PUBLIC_` variable.

## Configuration

Copy `.env.example` to `.env.local` and set:

```bash
OPENAI_API_KEY=your-key
OPENAI_MODEL=gpt-4.1-mini
OPENAI_TIMEOUT_MS=20000
```

`OPENAI_MODEL` is the single model-selection setting. The service applies a bounded timeout, one retry for rate limits/transient upstream failures, request-size limits, short-lived in-process caching, prompt-boundary instructions, and Zod validation after JSON parsing. Errors are normalized without logging user prompts or secrets.

## Features

- `generateCampaignDraft` creates a reviewable campaign draft. It never publishes. AI-created drafts require explicit brand approval before the publishing RPC will allow publication.
- `rankCreatorsForCampaign` is deterministic and transparent. It uses persisted campaign and creator records, combines multiple available signals, preserves provenance, and never automatically rejects or penalizes a creator.
- `askCampaignAssistant` uses only supplied campaign context and identifies missing information rather than inventing metrics, legal certainty, payment status, or completed actions.
- `improveCreatorProfile` provides optional bio/proposal suggestions and a `claimsToVerify` list. It must not invent followers, clients, demographics, credentials, or performance.

AI output is advisory. It cannot accept agreements, send binding offers, spend money, publish campaigns, approve deliverables, or make moderation decisions.

## Testing

The deterministic matching tests run with:

```bash
npm test
```

Live OpenAI calls require `OPENAI_API_KEY`, an installed `openai` dependency, and an explicitly configured model. Keep live calls in protected, opt-in integration tests with a strict spend limit.
