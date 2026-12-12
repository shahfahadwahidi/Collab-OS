# Supabase foundation

Database migrations will live in `supabase/migrations` and are the source of truth for schema and RLS.

Planned authorization model:

- `profiles.account_type` is the canonical role record; it must never be inferred from editable `user_metadata`.
- Every exposed table enables RLS.
- Organization-scoped records use membership policies, not only `TO authenticated`.
- Server-only service credentials are reserved for audited admin/background jobs and are never sent to the browser.

## Local setup

The Supabase CLI is not required to inspect this repository, but is required to apply migrations locally or to a linked project. Install it, run `supabase init` from the project root if needed, then use the CLI's documented `db start`, `db reset`, and `link`/`db push` commands. Do not paste service-role credentials into `.env.example`; use `.env.local` and a secret manager for deployment.

The migration sequence is intentionally split into foundation, campaign engine, role-integrity, collaboration, trust/admin, and security-hardening changes so each boundary is reviewable. The existing `collab-os` project has these migrations applied. For a permission test run, create two separate non-production users in Supabase Auth and complete onboarding once as `brand` and once as `creator`; verify negative cases with both sessions before treating the permission model as production-ready.

The checked-in `src/types/database.ts` is generated from the applied public schema and both Supabase client factories are bound to `Database`. Regenerate it after schema changes using the Supabase type generator and rerun `npm run typecheck`.

The collaboration completion migration adds agreement summaries, two-party amendments, accepted-offer immutability, private deliverable path validation, and notification-safe offer/message/deliverable RPCs. The workspace is documented in `docs/collaboration-workspace.md`.

Trust and administration are persisted through `profile_trust_indicators`, `reports`, `disputes`, `account_suspensions`, `admin_audit_logs`, `campaign_metrics`, and `reviews`. Trust values retain their provenance (`self_reported`, `platform_verified`, or `third_party_verified`); the application does not create verification badges or performance/payment records without persisted evidence. Admin mutations use server-authorized RPCs and append audit events. The latest trust/admin migrations are `20261212160000_trust_admin_access.sql`, `20261212170000_admin_disputes.sql`, and `20261212173000_reviews_workflow.sql`.
