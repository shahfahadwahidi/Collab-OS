# CollabOS End-to-End Functional Journey Report

Date: 2026-12-12

## Test environment

- Target: local CollabOS Next.js application.
- Data policy: no production data was accessed or modified.
- Authorized test accounts: BLOCKED — no test credentials were supplied.
- Supabase configuration: BLOCKED — `.env.local` is absent and `.env.example` contains placeholders only.
- Supabase CLI: unavailable in the environment.
- Browser server: BLOCKED — the sandbox rejects local socket binding with `listen EPERM`.

Because authentication and database journeys require a running Supabase project and separate authorized accounts, PASS is only used for source/static verification. Runtime persistence and cross-role behavior are marked BLOCKED, never assumed.

## Creator journey

| Step                           | Result                            | Evidence / issue                                                                                                   |
| ------------------------------ | --------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Register                       | BLOCKED                           | Registration form and server action exist; no Supabase test environment.                                           |
| Log in                         | BLOCKED                           | Real server action exists; no credentials or auth service.                                                         |
| Complete onboarding            | FIXED / BLOCKED                   | Added `/onboarding`; it calls `complete_onboarding` and redirects by role. Runtime confirmation requires Supabase. |
| Create profile                 | BLOCKED                           | Creator profile persistence depends on onboarding RPC/database.                                                    |
| Edit profile                   | BLOCKED                           | UI is an explicit read-only demo state; a connected profile editor is not implemented.                             |
| Browse campaigns               | BLOCKED                           | Page queries published campaigns through Supabase.                                                                 |
| Search/filter campaigns        | PASS (source) / BLOCKED (runtime) | Niche/platform GET filters are wired; location/budget controls are not present in the UI.                          |
| View details                   | BLOCKED                           | Dynamic route and query exist; requires campaign data.                                                             |
| Apply                          | BLOCKED                           | Server action exists; requires authenticated creator and eligible campaign.                                        |
| Track application status       | BLOCKED                           | Applications page is currently presentation-only demo data.                                                        |
| Receive/respond to invitations | BLOCKED                           | No creator invitation page/action is mounted.                                                                      |
| Negotiate offers               | BLOCKED                           | Collaboration backend exists, but no mounted creator negotiation UI.                                               |
| Accept agreements              | BLOCKED                           | No mounted agreement acceptance UI.                                                                                |
| Submit deliverables            | BLOCKED                           | Upload component is not mounted; storage and deliverable workflow require integration testing.                     |
| Communicate with brands        | BLOCKED                           | Chat component is not mounted; realtime requires Supabase.                                                         |
| Track progress                 | BLOCKED                           | Collaboration page is presentation-only demo data.                                                                 |
| View analytics                 | PASS (demo only)                  | Earnings page renders labeled presentation data; no verified analytics are claimed.                                |

## Brand journey

| Step                               | Result                            | Evidence / issue                                                                                                                                                   |
| ---------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Register                           | BLOCKED                           | Real registration form exists; Supabase unavailable.                                                                                                               |
| Log in                             | FIXED / BLOCKED                   | Login now reads `profiles.account_type` and routes creators to `/creator`, brands to `/brand`, incomplete accounts to `/onboarding`. Runtime confirmation blocked. |
| Complete onboarding                | FIXED / BLOCKED                   | Added shared onboarding form and server action.                                                                                                                    |
| Create/edit brand profile          | BLOCKED                           | Onboarding creates the brand row; no mounted profile editor exists.                                                                                                |
| Create campaign                    | BLOCKED                           | Draft form and server action exist; requires authenticated brand.                                                                                                  |
| Edit campaign                      | BLOCKED                           | No campaign edit route is mounted.                                                                                                                                 |
| Publish/pause                      | BLOCKED                           | Publish and pause server actions exist, but pause is not mounted in the campaign page.                                                                             |
| Discover/search/filter creators    | PASS (source) / BLOCKED (runtime) | Demo creator search is wired; live creator data requires Supabase.                                                                                                 |
| View creator profile               | PASS (source)                     | Dynamic demo profile route and not-found state exist.                                                                                                              |
| Invite creators                    | BLOCKED                           | Profile CTA navigates to campaigns, but no invitation form/action is mounted.                                                                                      |
| Review applications                | BLOCKED                           | Applications page/action is not mounted for brands.                                                                                                                |
| Send/negotiate offers              | BLOCKED                           | Backend functions exist, but no mounted offer workflow UI.                                                                                                         |
| Manage agreements                  | BLOCKED                           | No mounted agreement management UI.                                                                                                                                |
| Review/approve/revise deliverables | BLOCKED                           | No mounted deliverable review UI.                                                                                                                                  |
| Analytics                          | PASS (demo only)                  | Analytics shell renders labeled presentation values only.                                                                                                          |

## Admin journey

| Step               | Result  | Evidence / issue                                                              |
| ------------------ | ------- | ----------------------------------------------------------------------------- |
| Access dashboard   | BLOCKED | Admin layout exists, but no authorized admin account or runtime server.       |
| Review activity    | BLOCKED | Dashboard metrics are placeholder presentation content.                       |
| Manage users       | BLOCKED | Query page exists; RLS and admin session require Supabase.                    |
| Review campaigns   | BLOCKED | Query page exists; RLS and admin session require Supabase.                    |
| Handle reports     | BLOCKED | Query page and admin RPC actions exist; no runtime database.                  |
| Moderation actions | BLOCKED | Server actions call admin RPCs, but no mounted action controls are available. |
| Verify permissions | BLOCKED | Requires separate admin, brand, and creator sessions against Supabase RLS.    |

## Persistence checks

Refresh persistence, logout/login persistence, cross-role visibility, RLS isolation, storage authorization, and realtime updates could not be executed without configured Supabase and authorized test accounts. No persistence success is claimed.

## Static verification

- TypeScript: PASS.
- Unit tests: PASS (2 deterministic AI matching tests).
- Formatting: PASS.
- ESLint: PASS with one existing configuration warning.
- Playwright: BLOCKED because the configured web server exits before listening (`listen EPERM`).
- Production build: BLOCKED/FAIL with webpack errors in the current environment.

## Fixes made in this phase

- Added `/onboarding` with brand/creator role selection and required role-specific fields.
- Added a server form action for onboarding.
- Changed login routing to use the persisted profile account type instead of always sending users to the brand workspace.
- Preserved server-side validation and the existing `complete_onboarding` RPC as the source of truth.

## Required next execution

Provide a non-production Supabase project URL/key and three authorized test accounts (brand, creator, admin), then run:

```bash
npm run dev
npm run test:e2e
```

The next pass should add fixture-driven tests for every blocked workflow, especially invitations, offers, agreements, messaging, deliverables, admin controls, and RLS role isolation.
