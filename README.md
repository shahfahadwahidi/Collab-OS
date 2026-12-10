# CollabOS

CollabOS is a production-minded operating system for brand, agency, and creator partnerships. It is designed to make discovery, negotiation, collaboration, delivery, and reporting feel like one connected workflow.

## Current status

This repository is the MVP foundation phase. It includes a Next.js App Router shell, the initial design system, a responsive workspace preview, strict TypeScript, linting/formatting checks, Supabase client boundaries, and a campaign-management backend foundation. The dashboard currently uses clearly identified presentation-only sample content when no Supabase account is connected; it does not pretend to be connected to a live campaign database.

## Stack

- Next.js App Router and React
- TypeScript in strict mode
- Tailwind CSS with reusable `src/components/ui` primitives
- Supabase SSR/browser clients for Auth, PostgreSQL, and Storage
- Zod for runtime environment and future server-input validation
- Gemini integration reserved for server-side recommendation workflows
- Vercel-ready deployment configuration

## Architecture

```text
src/
  app/                  Routes, layouts, metadata, global styles
  components/ui/        Small reusable presentation primitives
  features/             Domain-oriented use cases and feature components
  lib/                  Shared utilities, env validation, integrations
    supabase/           Browser and server Supabase clients
  types/                Shared domain types
supabase/
  migrations/           Versioned schema, lifecycle functions, and RLS migrations
  README.md             Database security conventions
docs/                   Product and engineering decisions
```

The UI layer should not own authorization or business rules. Sensitive mutations belong in Server Actions or Route Handlers with Zod validation and a server-side Supabase client. RLS remains the final data-access boundary. Campaign publishing, applications, invitations, and status changes are implemented as validated Supabase functions in `supabase/migrations/20261210123000_campaign_engine.sql`; see `docs/campaign-engine.md`. Gemini calls will be server-only and should return typed, explainable recommendation results rather than opaque UI promises.

## Design system

CollabOS uses a quiet, premium B2B visual language: deep navy ink, off-white canvas, white panels, soft cool borders, and violet only for focus, progress, and primary actions. Typography is Geist with tight display tracking and generous body line-height. Panels use restrained radii and one consistent shadow token; status is communicated with text and accessible color pairings. Responsive layout starts mobile-first, with the dashboard rail appearing at large breakpoints.

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`. The current dashboard preview is available at `/dashboard`.

Before opening a PR:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```

## AI features

Gemini campaign drafting, campaign assistance, creator profile assistance, and deterministic creator ranking are documented in [docs/ai.md](/home/shahfahad/collabos/docs/ai.md). Generated campaign content always requires explicit brand review before publishing, and recommendation scores never make an automatic accept/reject decision.

## Environment variables

Only the two `NEXT_PUBLIC_SUPABASE_*` values are safe for browser use. `SUPABASE_SERVICE_ROLE_KEY` and `GEMINI_API_KEY` are server-only placeholders and must never be exposed through `NEXT_PUBLIC_` variables, client components, or logs.

## Demo content

The landing page and dashboard contain presentation-only sample copy for the Aster & Co. demo workspace. It is not seed data and does not represent a successful external integration. Live data and demo-account seeding will be added with the first database migration.

## Next phase

The next implementation phase should add Supabase schema/RLS for organizations, memberships, profiles, campaigns, applications, invitations, offers, deliverables, and activity events; then wire email/password and OAuth authentication with role-aware onboarding. See `DEVELOPMENT_PLAN.md` for the sequence and acceptance criteria.
