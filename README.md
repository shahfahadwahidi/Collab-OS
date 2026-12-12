# CollabOS

CollabOS is a production-minded operating system for brand, agency, and creator partnerships. It is designed to make discovery, negotiation, collaboration, delivery, and reporting feel like one connected workflow.

## Current status

This repository contains the CollabOS MVP foundation and a broad functional vertical slice: role-aware auth/onboarding, Supabase schema/RLS, campaign creation and discovery, applications/invitations, AI service modules, collaboration RPCs, trust/admin migrations, responsive dashboard shells, and QA documentation. Some collaboration and admin experiences remain backend-backed but are not yet mounted as complete production UI. Demo dashboards are explicitly presentation-only when no connected account is available.

## Stack

- Next.js App Router and React
- TypeScript in strict mode
- Tailwind CSS with reusable `src/components/ui` primitives
- Supabase SSR/browser clients for Auth, PostgreSQL, and Storage
- Zod for runtime environment and future server-input validation
- OpenAI Responses API integration reserved for server-side AI workflows
- Vercel-ready deployment configuration

## Architecture

```text
src/
  app/                  Routes, layouts, metadata, global styles
  components/ui/        Small reusable presentation primitives
  lib/                  Shared utilities, env validation, integrations
    supabase/           Browser and server Supabase clients
  types/                Shared domain types
supabase/
  migrations/           Versioned schema, lifecycle functions, and RLS migrations
  README.md             Database security conventions
docs/                   Product and engineering decisions
  *-report.md           Audit and release evidence
```

The UI layer does not own authorization or business rules. Sensitive mutations belong in Server Actions or Supabase RPCs with Zod validation and a server-side Supabase client. RLS remains the final data-access boundary. Campaign publishing, applications, invitations, and status changes are implemented as validated Supabase functions in `supabase/migrations/20261210123000_campaign_engine.sql`; collaboration and trust/admin rules are in the later migrations. OpenAI calls are server-only and return typed, explainable recommendation results rather than opaque UI promises.

## Design system

CollabOS uses a quiet, premium B2B visual language: deep navy ink, off-white canvas, white panels, soft cool borders, and violet only for focus, progress, and primary actions. Typography is Geist with tight display tracking and generous body line-height. Panels use restrained radii and one consistent shadow token; status is communicated with text and accessible color pairings. Responsive layout starts mobile-first, with the dashboard rail appearing at large breakpoints.

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`. Public routes include `/`, `/how-it-works`, `/for-brands`, `/for-creators`, `/pricing`, `/login`, `/register`, `/forgot-password`, and `/update-password`. Workspace routes are grouped under `/brand`, `/creator`, and `/admin`.

Before opening a PR:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```

## AI features

OpenAI campaign drafting, campaign assistance, creator profile assistance, and deterministic creator ranking are documented in [docs/ai.md](/home/shahfahad/collabos/docs/ai.md). Generated campaign content always requires explicit brand review before publishing, and recommendation scores never make an automatic accept/reject decision.

## Environment variables

Only the two `NEXT_PUBLIC_SUPABASE_*` values are safe for browser use. `SUPABASE_SERVICE_ROLE_KEY` and `OPENAI_API_KEY` are server-only placeholders and must never be exposed through `NEXT_PUBLIC_` variables, client components, or logs.

## Demo content

The landing page and dashboard contain presentation-only sample copy for the Aster & Co. demo workspace. It is not seed data and does not represent a successful external integration. Live data and demo-account seeding will be added with the first database migration.

## Known limitations and next phase

- Local browser/E2E verification requires an environment that permits the Next.js server to bind a local socket.
- The existing Supabase project has the schema and RLS migrations applied, but non-production brand, creator, and admin test accounts are still required for authenticated workflow tests.
- Invitation management, offer negotiation, agreements, deliverable review, notifications, realtime messaging, and admin moderation need complete mounted UI flows.
- Production build verification must run in a supported Node/host environment; this sandbox reports process-binding errors.

See `DEVELOPMENT_PLAN.md` and the QA reports in `docs/` for acceptance criteria and evidence.
