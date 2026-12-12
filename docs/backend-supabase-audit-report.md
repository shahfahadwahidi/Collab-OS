# CollabOS Backend and Supabase Integration Audit

Date: 2026-12-12

## Access and test boundary

The existing `collab-os` Supabase project was used: project ref `wvtglxvrxuotxanowolm`, region `ap-south-1`, status `ACTIVE_HEALTHY`. No production data was accessed or changed. The project initially contained only Supabase storage tables and zero auth users; the repository migrations were then applied to this existing project in order.

## Configuration audit

| Area                        | Result             | Notes                                                                                                                                 |
| --------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Browser client              | PASS (source)      | Uses `createBrowserClient` with only public URL/publishable key.                                                                      |
| Server client               | PASS (source)      | Uses `createServerClient` and request cookies; does not load service-role credentials.                                                |
| Service-role exposure       | PASS (source)      | No service-role key reference exists in client code or `NEXT_PUBLIC_` variables.                                                      |
| OpenAI secret exposure      | PASS (source)      | `OPENAI_API_KEY` is server-only.                                                                                                      |
| Environment validation      | PARTIAL            | Public Supabase values are validated with Zod; no startup check exists for production redirect configuration.                         |
| Middleware session refresh  | PASS (source)      | Calls `auth.getUser()` and writes refreshed cookies when public configuration exists.                                                 |
| Protected-route enforcement | FAIL               | Middleware refreshes sessions but does not reject unauthenticated access or enforce brand/creator/admin role boundaries.              |
| Password reset              | FIXED / UNVERIFIED | Added reset request, callback code exchange, and update-password actions; Supabase redirect URLs still require project configuration. |

## Live database/RLS audit

All 24 CollabOS public tables now exist in the project and the live catalog reports `rowsecurity = true` for every one. The live query reports zero public tables missing RLS. Both private buckets exist and `storage.objects` has eight authenticated policies covering portfolio and deliverable insert/select/update/delete paths.

Source and live RLS coverage is present for profiles, brands, creator data, campaigns, applications, invitations, offers, agreements, deliverables, messages, notifications, metrics, reviews, trust, reports, disputes, suspensions, and audit logs. Read-only authorization probes passed: anonymous and unauthenticated `authenticated`-role profile reads returned zero rows; anonymous ownership-helper RPC execution was denied; anonymous profile insertion was rejected by RLS.

## Confirmed issues fixed

1. Admin RPC writes were `SECURITY INVOKER`, but the migration did not provide the required admin RLS policies for campaigns, reports, trust indicators, suspensions, or audit-log inserts. Added `20261212120000_backend_security_hardening.sql` with explicit policies.
2. Creator counteroffers called `send_collaboration_offer`, which only allowed campaign brands. The hardening migration now allows a creator only to create a counteroffer against an existing offer addressed to that creator; initial offers remain brand-owned.
3. `respond_to_offer` allowed either campaign participant to respond without checking which party sent the current offer. The hardening function verifies that only the other party can respond.
4. Collaboration chat imported a server-only module into a client component. Added a server-action wrapper and changed the client to call that wrapper.
5. Deliverable upload paths began with `agreementId`, while storage policies authorize the first segment as `campaignId`. The component now requires `campaignId` and uses `campaignId/agreementId/...`; it no longer trusts a client-supplied user ID in the path.
6. Password reset was absent. Added `/forgot-password`, `/update-password`, `/auth/callback`, and server-side reset/update actions.

## Workflow audit

| Capability               | Source result                                                                        | Live result                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| Registration             | Server action validates email/password/role metadata                                 | BLOCKED: project has zero auth users and no test credentials                     |
| Login/logout/session     | Cookie-backed SSR client and logout action exist; role-aware redirect is implemented | BLOCKED                                                                          |
| Profiles/brands/creators | Queries and onboarding RPC exist                                                     | BLOCKED                                                                          |
| Campaign CRUD            | Draft creation and publish/pause RPCs exist; edit UI is incomplete                   | BLOCKED                                                                          |
| Applications             | RPCs and RLS exist                                                                   | BLOCKED                                                                          |
| Invitations              | RPCs and RLS exist; UI is incomplete                                                 | BLOCKED                                                                          |
| Offers/agreements        | RPCs exist; counteroffer authorization was hardened                                  | BLOCKED: no authenticated test accounts                                          |
| Messaging                | Realtime client and RPC exist; server boundary fixed                                 | BLOCKED; component is not mounted by a route                                     |
| Notifications            | Database writes and read policy exist                                                | BLOCKED; no complete notifications UI                                            |
| Deliverables             | RPCs and storage policies exist; upload path fixed                                   | BLOCKED; upload component is not mounted and does not create the deliverable row |
| Storage                  | Portfolio and deliverable policies exist                                             | PASS (catalog/policy); authenticated upload isolation BLOCKED                    |
| Realtime                 | Messages subscription is implemented                                                 | BLOCKED: no live channel test                                                    |
| Admin                    | Admin actions and audit log schema exist; RLS hardening added                        | BLOCKED: no admin session/project                                                |

## Verification performed

- TypeScript: PASS.
- ESLint: PASS with one existing configuration warning.
- Unit tests: PASS — 2 AI matching tests.
- Prettier: PASS.
- Live SQL/RLS catalog and anonymous-denial tests: PASS.
- Live auth tests: BLOCKED.
- Live storage tests: BLOCKED.
- Live realtime tests: BLOCKED.

## Migration application status

The repository migrations were applied to the existing Supabase project through the Supabase migration tool. The project now contains the expected schema, policies, functions, buckets, and migration history. The function-security hardening migration was also applied; Supabase security advisors now report only the intentional authenticated access to SECURITY DEFINER ownership helpers. Anonymous access to those helpers is revoked.

Live authenticated workflow testing remains pending because the project has zero auth users and no authorized brand, creator, or admin test credentials were supplied.

## Backend optimization follow-up

Date: 2026-12-12

The existing project was re-inspected before making changes. No new Supabase project was created and no application rows were deleted or rewritten.

### Changes applied

- Added `20261212190000_backend_query_security_optimization.sql` with additive indexes for all 30 foreign-key advisor findings, owner/participant plus newest-first page queries, published campaign discovery, unread notifications, report queues, and audit-log ordering.
- Added `20261212191000_admin_audit_rls_plan.sql` to evaluate the existing admin audit-log authorization helper once per statement through a scalar subquery. This removes the live `auth_rls_initplan` performance warning.
- Added `20261212192000_storage_upload_constraints.sql`, enforcing a 100 MB maximum and the supported JPEG, PNG, WEBP, MP4, and PDF MIME types on both private storage buckets. Existing objects and policies were preserved.
- Reused a singleton browser Supabase client in `src/lib/supabase/browser.ts` to avoid creating a new realtime/auth client on every client-side call. Server clients remain request-scoped.

### Live verification

- PASS: Supabase project remained `ACTIVE_HEALTHY`.
- PASS: 25 public application tables reported RLS enabled.
- PASS: representative optimization indexes were present after migration.
- PASS: `admin_audit_logs` policy now uses `select private.is_admin()`.
- PASS: both storage buckets remain private and now report the upload constraints above.
- PASS: no destructive DDL or data mutation was used.
- BLOCKED: authenticated CRUD, cross-role isolation, storage upload, and realtime tests still require separate authorized non-production accounts. The live project has no supplied brand/creator/admin test credentials.

### Remaining advisor findings

The performance advisor still reports unused indexes because the current project has little or no production workload; that is not evidence that the indexes are invalid. It also reports multiple permissive policies where separate role permissions intentionally combine with OR semantics. The security advisor reports five authenticated SECURITY DEFINER ownership helpers; these are intentionally used inside RLS to avoid recursive policy evaluation, have pinned search paths, and have anonymous execution revoked. They should be reviewed again if the authorization design is refactored.

### Local verification after changes

- PASS: `npm run typecheck`
- PASS: `npm run lint`
- PASS: `npm run test -- --run` (5 tests)
- PASS: `npm run format:check`
- FAIL: `npm run build` — Next.js reports a generic webpack failure without a module diagnostic in the captured output; this pre-existing application build issue is outside the additive backend migration and remains unresolved.

## Required live verification matrix

Using non-production accounts, verify:

- brand A cannot read or update brand B campaigns;
- creator A cannot read or update creator B private profile/social/portfolio rows;
- a creator can counter only a brand-sent offer addressed to that creator;
- an offer sender cannot respond to its own offer;
- non-admin users cannot invoke admin RPCs or write audit logs;
- storage paths outside the user’s portfolio or collaboration campaign are rejected;
- chat messages are visible only to agreement participants;
- refresh and logout/login preserve only authorized persisted state.
