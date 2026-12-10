# CollabOS development plan

## Guiding constraints

1. Authorization is enforced in Supabase RLS and rechecked on every sensitive server mutation.
2. UI states are explicit: loading, empty, error, success, and permission-denied are first-class states.
3. Business rules live in feature/domain modules, not in page components.
4. External integrations only report success after a real response has been validated.
5. Demo data is isolated, labeled, and never mixed into production queries.

## Phase 0 — foundation (complete)

- Next.js App Router and strict TypeScript setup.
- Tailwind tokens and reusable button primitive.
- Responsive landing page and workspace shell.
- Supabase browser/server boundaries and middleware session refresh hook.
- Environment placeholder file, README, and project conventions.
- ESLint, Prettier, typecheck, and production build scripts.

## Phase 1 — identity and tenancy

- Add migrations for `organizations`, `organization_members`, `profiles`, and role enums.
- Add RLS policies for organization membership and profile ownership.
- Implement sign-up, sign-in, sign-out, password reset, and session refresh.
- Add role-aware onboarding for brand, agency, creator, and admin.
- Acceptance: a user can only read or mutate records belonging to an organization they belong to; changing client metadata cannot change role access.

## Phase 2 — profiles and discovery

- Creator profile, portfolio, audience snapshot, rate-card, and availability models.
- Brand and agency profile models with verification/moderation status.
- Storage buckets and policies for portfolio media.
- Search/filter service with server-side pagination and privacy controls.
- Acceptance: creators control public profile visibility; private media is inaccessible without an authorized signed URL.

## Phase 3 — campaigns and matching

- Campaign briefs, requirements, budgets, deliverable definitions, and lifecycle states.
- Applications and invitations with idempotent state transitions.
- Server-only Gemini recommendation endpoint with Zod input/output schemas, confidence/explanation fields, and audit events.
- Acceptance: no recommendation is presented as an action taken; every invite/application transition is persisted and authorized.

## Phase 4 — offers and collaboration

- Offer/version model for negotiation history, counter-offers, acceptance, and expiry.
- Campaign workspace with activity feed, messages, files, and deadlines.
- Deliverable submission, review comments, revision requests, and approval.
- Acceptance: immutable offer history; only authorized participants can see workspace content.

## Phase 5 — analytics and moderation

- Campaign performance events and report aggregates.
- Admin moderation queue for profiles, media, reports, and disputes.
- Audit log for privileged actions and exportable reports.
- Acceptance: admin actions are scoped, logged, reversible where possible, and protected by explicit admin policies.

## Phase 6 — production hardening

- Automated tests for domain transitions and RLS policies.
- Error monitoring, structured logs, rate limits, webhook verification, and background jobs.
- Accessibility review, performance budget, security review, and Vercel preview/production environments.
- Acceptance: CI runs typecheck, lint, formatting, tests, and build; secrets and migrations are documented for deployment.

## Definition of done for each feature

- Typed domain input/output and server-side validation.
- RLS policy and negative authorization test.
- Loading, empty, error, success, and permission-denied UI states.
- Responsive keyboard-accessible UI.
- Documentation update and focused automated test.
