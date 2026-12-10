# Supabase foundation

Database migrations will live in `supabase/migrations` and are the source of truth for schema and RLS.

Planned authorization model:

- `profiles.role` is the canonical role record; it must never be inferred from editable `user_metadata`.
- Every exposed table enables RLS.
- Organization-scoped records use membership policies, not only `TO authenticated`.
- Server-only service credentials are reserved for audited admin/background jobs and are never sent to the browser.

## Local setup

The Supabase CLI is not required to inspect this repository, but is required to apply migrations locally or to a linked project. Install it, run `supabase init` from the project root if needed, then use the CLI's documented `db start`, `db reset`, and `link`/`db push` commands. Do not paste service-role credentials into `.env.example`; use `.env.local` and a secret manager for deployment.

The migration sequence is intentionally split into foundation, campaign engine, and role-integrity changes so each security boundary is reviewable. After applying them, create two separate test users in Supabase Auth and complete onboarding once as `brand` and once as `creator`. Verify negative cases with the creator session before treating the permission model as production-ready.
