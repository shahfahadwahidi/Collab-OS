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
- Supabase browser/server boundaries, middleware session refresh, protected routes, and role-aware redirects.
- Environment placeholder file, README, and project conventions.
- ESLint, Prettier, typecheck, and production build scripts.

## Phase 1 — identity and tenancy (partially complete)

- Profiles, brands, creator profiles, role enums, auth actions, onboarding, logout, password reset, and session cookies are implemented. Organizations and memberships remain future work.
- Add RLS policies for organization membership and profile ownership.
- Implement sign-up, sign-in, sign-out, password reset, and session refresh.
- Add role-aware onboarding for brand, agency, creator, and admin.
- Acceptance: a user can only read or mutate records belonging to an organization they belong to; changing client metadata cannot change role access.

## Phase 2 — profiles and discovery (partially complete)

- Creator profile, social, portfolio, public visibility, brand records, storage buckets, and discovery queries are implemented. A complete profile editor and verified integrations remain future work.
- Brand and agency profile models with verification/moderation status.
- Storage buckets and policies for portfolio media.
- Search/filter service with server-side pagination and privacy controls.
- Acceptance: creators control public profile visibility; private media is inaccessible without an authorized signed URL.

## Phase 3 — campaigns and matching (partially complete)

- Campaign briefs, budgets, lifecycle states, eligibility, publishing validation, applications, invitations, and deterministic/AI matching modules are implemented. Complete brand application-management UI remains.
- Applications and invitations with idempotent state transitions.
- Server-only OpenAI recommendation endpoint with Zod input/output schemas, confidence/explanation fields, and audit events.
- Acceptance: no recommendation is presented as an action taken; every invite/application transition is persisted and authorized.

## Phase 4 — offers and collaboration (backend foundation complete; UI incomplete)

- Offer/version model for negotiation history, counter-offers, acceptance, and expiry.
- Collaboration offers, counteroffer authorization, agreements, messages, deliverables, revisions, notifications, and storage policies exist in migrations/RPCs. The mounted workspace UI is incomplete.
- Deliverable submission, review comments, revision requests, and approval.
- Acceptance: immutable offer history; only authorized participants can see workspace content.

## Phase 5 — analytics and moderation (backend foundation complete; UI incomplete)

- Campaign performance events and report aggregates.
- Trust indicators, reports, disputes, suspensions, admin audit logs, and admin RPC authorization exist. Complete moderation controls and verified analytics UI remain.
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
