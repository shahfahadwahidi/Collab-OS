# CollabOS OpenAI integration verification

Date: 2026-12-12

## Status

The OpenAI migration is **implemented and locally verified**, but live API verification is **BLOCKED** because `OPENAI_API_KEY` is not configured in `.env.local`. The collaboration assistant feature requested by the product brief is not implemented; existing offer/agreement workflows do not call an AI service.

## Provider audit

- Gemini and Google Generative AI references: none in application source, dependencies, or `.env.example`.
- Anthropic, Claude, Cohere, and Mistral references: none in application source or dependencies.
- Official SDK: `openai@5.23.2` installed; `package.json` accepts `^5.12.2`.
- OpenAI calls are centralized in `src/lib/ai/openai.ts`.
- No streaming implementation exists; current features use bounded structured responses.
- No separate AI API route exists; protected Server Actions call the service layer.

## Architecture verification

`src/lib/ai/openai.ts` uses the official `OpenAI` SDK and `client.responses.create`. It supplies a configurable model, server-only API key, timeout, `maxRetries: 0` with one bounded application retry for 429/5xx responses, `text.format` JSON Schema structured output, Zod validation, a request-size limit, short-lived cache, and `store: false` to avoid retaining supplied campaign/profile content by default.

Prompt boundaries explicitly treat user-provided content as untrusted data. Prompts prohibit fabricated metrics, approvals, payments, legal outcomes, credentials, and actions. The service does not invoke mutations or make acceptance, contract, or financial decisions.

## Feature matrix

| Feature                 | Implementation                                                                                                                                 | Verification                                          |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Campaign generator      | `campaign-generator.ts`, protected brand Server Action, structured campaign draft                                                              | PASS locally through schemas/mocks; live call BLOCKED |
| Creator matching        | `matching-service.ts` loads persisted campaigns, eligibility, creators, profiles, and social platforms; deterministic ranking in `matching.ts` | PASS — deterministic tests; no follower-only scoring  |
| Profile assistant       | `creator-profile-assistant.ts`, protected creator Server Action, bio/proposal suggestions and claims-to-verify                                 | PASS locally through schemas/mocks; live call BLOCKED |
| Campaign assistant      | `campaign-assistant.ts`, protected brand Server Action, contextual recommendations and missing-information output                              | PASS locally through schemas/mocks; live call BLOCKED |
| Collaboration assistant | Not implemented                                                                                                                                | BLOCKED / outstanding feature                         |

Creator matching marks engagement and base rate as creator-provided and leaves authenticity, audience geography, and historical performance unknown when not verified. It does not invent metrics.

## Security verification

- `OPENAI_API_KEY` is read only from `process.env` in a server-only module.
- No `NEXT_PUBLIC_OPENAI_API_KEY` exists.
- AI UI components call Server Actions rather than importing the SDK.
- Inputs are validated with Zod before prompt construction.
- Structured outputs are validated with Zod after JSON parsing.
- Rate limits, timeouts, oversized prompts, malformed JSON, and missing configuration return typed service errors.
- User prompts and secrets are not logged.
- Campaign generation returns `reviewRequired: true`; it cannot publish automatically.
- AI recommendations do not accept/reject creators or approve agreements.

## Tests

- `npm run typecheck`: PASS.
- `npm run lint`: PASS.
- `npm run test -- --run`: PASS — 5 tests, including rate-limit retry, malformed output, missing-key configuration, and deterministic matching.
- `npm run build`: PASS — 39 generated pages.
- `npm run format:check`: PASS.
- Live OpenAI request: BLOCKED — `OPENAI_API_KEY` missing.

## Configuration

```env
OPENAI_API_KEY=server-only-key
OPENAI_MODEL=gpt-4.1-mini
OPENAI_TIMEOUT_MS=20000
```

The model is configurable through `OPENAI_MODEL`; the code fallback is `gpt-4.1-mini`. A live smoke test should be run only with an authorized key and an explicit spend limit.

The implementation follows the Responses API shape documented by OpenAI: `responses.create`, `output_text`, and `text.format` for structured outputs. See the [Responses API migration guide](https://developers.openai.com/api/docs/guides/migrate-to-responses).

## Remaining blockers

1. Provide a valid server-side API key and run a live smoke test for each feature.
2. Implement and test the collaboration assistant if that product requirement remains in scope.
3. Add executable integration tests for authenticated brand/creator authorization around AI Server Actions.
