# CollabOS Supabase Security and Role Isolation Audit

Date: 2026-12-12  
Project: `collab-os` (`wvtglxvrxuotxanowolm`)  
Environment: existing Supabase project; no schema or application data was modified during this audit

## Executive result

The Supabase project is `ACTIVE_HEALTHY`. All 25 public application tables have Row Level Security enabled. Storage buckets are private and constrained to the supported file types and 100 MB maximum size.

The audit is **not a security sign-off** because two live checks remain blocked:

- Leaked-password protection is confirmed **DISABLED** by the Supabase security advisor.
- Authenticated cross-role isolation, session persistence, and logout invalidation could not be exercised because the repository has no authorized non-production brand, creator, or administrator test credentials configured.

## Status matrix

| Area                                  | Status            | Evidence / limitation                                                                                                          |
| ------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Supabase project health               | PASS              | `ACTIVE_HEALTHY`, Postgres 17.12                                                                                               |
| Public table RLS coverage             | PASS              | 25/25 public tables report `rowsecurity = true`; 0 disabled                                                                    |
| RLS policy inventory                  | PASS (structural) | 69 policies across the 25 tables; ownership and role predicates are defined in migrations                                      |
| Anonymous denial probes               | PASS              | Prior live probes denied unauthenticated profile access, anonymous ownership-helper execution, and anonymous profile insertion |
| Leaked-password protection            | FAIL              | Supabase advisor `auth_leaked_password_protection` reports disabled                                                            |
| Brand/creator authenticated isolation | BLOCKED           | No configured test accounts or test credentials                                                                                |
| Administrator authorization           | BLOCKED           | No configured administrator test account                                                                                       |
| Session persistence                   | BLOCKED           | Requires a real browser session and authorized test account                                                                    |
| Logout invalidation                   | BLOCKED           | Requires a real browser session and authorized test account                                                                    |
| Storage bucket visibility             | PASS              | `creator-portfolios` and `campaign-deliverables` are private                                                                   |
| Authenticated storage isolation       | BLOCKED           | Requires separate authenticated creator/brand test accounts                                                                    |
| Realtime authorization                | BLOCKED           | Requires an authenticated participant pair and live channel test                                                               |
| Secret exposure                       | PASS (source)     | No service-role key is used in browser code; no `NEXT_PUBLIC_OPENAI_API_KEY` is present                                        |

## Live RLS verification

The live catalog contains these 25 public application tables, all with RLS enabled:

`profiles`, `brands`, `creator_profiles`, `creator_social_accounts`, `creator_portfolio_items`, `campaign_categories`, `campaigns`, `campaign_applications`, `campaign_invitations`, `collaboration_offers`, `agreements`, `deliverables`, `content_reviews`, `messages`, `notifications`, `campaign_metrics`, `reviews`, `campaign_eligibility`, `deliverable_revisions`, `profile_trust_indicators`, `reports`, `disputes`, `account_suspensions`, `admin_audit_logs`, and `agreement_amendments`.

The live policy catalog reports 69 policies:

- SELECT: 33
- INSERT: 17
- UPDATE: 12
- DELETE: 0

The lack of DELETE policies is intentional in the current design: sensitive lifecycle changes are represented by status changes or server-side/RPC workflows rather than unrestricted row deletion. This should remain covered by authenticated integration tests before release.

The policy source uses ownership checks, participant checks, campaign visibility checks, and `private.is_admin()` for administrative records. Five `SECURITY DEFINER` ownership helper functions remain visible to the authenticated role. Supabase flags these as warnings; they are intentionally used inside RLS to avoid recursive policy evaluation, have pinned search paths, and anonymous execution was revoked. They should not be exposed as a general-purpose application API without a further authorization review.

## Storage verification

Both buckets are private:

- `creator-portfolios`
- `campaign-deliverables`

Both report a 100 MB file-size limit and allow only JPEG, PNG, WEBP, MP4, and PDF MIME types. Bucket policies were not changed during this audit. Per-user and per-campaign upload isolation remains **BLOCKED** until authenticated storage tests run with separate test accounts.

## Leaked-password protection

### Current status: FAIL

The live Supabase security advisor reports:

`auth_leaked_password_protection`: **Leaked Password Protection Disabled**.

No available connected Supabase control tool in this environment exposes the Auth password-security setting, so it was not changed or claimed as enabled.

### Required authorized action

In the existing Supabase project (`collab-os`), an authorized project administrator must:

1. Open Supabase Dashboard → **Authentication** → **Configuration** (or **Settings**, depending on dashboard version).
2. Open the **Password security** section.
3. Enable **Leaked password protection** / Have I Been Pwned password checking.
4. Save the configuration.
5. Re-run the Supabase security advisor and confirm `auth_leaked_password_protection` no longer appears.

The setting is complete only when the dashboard and advisor both confirm it. A new migration is not appropriate for this Auth-managed setting.

## Executable role-isolation test status

The repository contains the executable suite at:

- `tests/integration/collabos.integration.test.ts`
- `vitest.integration.config.ts`
- `tests/integration/README.md`

Command executed:

```bash
npm run test:integration -- --reporter=verbose
```

Result:

```text
Test Files  1 skipped (1)
Tests       9 skipped (9)
```

The suite correctly skipped because all required `COLLABOS_TEST_*` Supabase URL, publishable key, brand credentials, and creator credentials are absent. This is **BLOCKED**, not a passing isolation result.

The suite is designed to verify, using isolated test data:

- campaign ownership and cross-brand access;
- creator profile privacy and cross-creator modification denial;
- application and invitation authorization;
- offer counteroffer/response authorization;
- invalid input handling;
- profile and campaign persistence;
- OpenAI error handling where applicable.

An administrator-specific fixture and authenticated storage/realtime cases are still required for complete security coverage.

## Authentication and route enforcement review

`middleware.ts` refreshes the Supabase session with `auth.getUser()`, redirects unauthenticated users from `/dashboard`, `/brand`, `/creator`, `/admin`, and `/onboarding` to `/login`, and redirects authenticated users to the role-appropriate workspace. Admin access is based on the server-provided `app_metadata.role`.

Source review is not a substitute for live authentication testing. The following remain BLOCKED without test accounts:

- registration and email-confirmation behavior;
- login and session-cookie persistence after refresh;
- logout invalidation;
- creator/brand/admin route isolation;
- password reset end-to-end behavior;
- database writes under authenticated RLS;
- storage and realtime authorization.

## Changes made in this audit

No database migrations, policies, Auth settings, storage rules, or application source files were modified. This report records verified live state and the remaining external setup requirement.

## Release blockers and next actions

1. **Fix leaked-password protection:** enable it in the existing Supabase Dashboard and verify the advisor clears.
2. **Provision isolated non-production accounts:** one creator, one brand, and one administrator with no real-user data.
3. **Configure test-only environment variables locally/CI:** use the variables documented in `tests/integration/README.md`; never commit them.
4. **Run authenticated integration tests** and add administrator, storage-isolation, realtime, refresh, and logout cases.
5. **Re-run the security advisor** after the Auth setting change and review the five intentional `SECURITY DEFINER` helper warnings.

Until items 1–4 are complete, CollabOS should not be declared production-ready from a Supabase security perspective.
