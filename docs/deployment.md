# CollabOS deployment and rollback

## Vercel

Import the repository into Vercel as a Next.js project. `vercel.json` runs typecheck, lint, unit tests, and the production build as the build command. Configure the production environment variables from `.env.example` in Vercel Project Settings; never commit `.env.local` or service-role credentials.

Required values:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` only for audited server/background work, if later required
- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `OPENAI_TIMEOUT_MS`

## Supabase production setup

Apply migrations in filename order using the Supabase CLI or your approved migration pipeline. Configure Auth Site URL to the Vercel production URL and add preview URLs only when explicitly needed. Configure redirect URLs for `/auth/callback` and keep email confirmation enabled for production.

Use separate Supabase projects for local, preview, and production. Run RLS and storage negative tests against a disposable project before applying to production. Admin authorization uses the server-managed `app_metadata.role = admin` claim; never use editable user metadata for authorization.

## Release checklist

1. CI passes on the exact commit to deploy.
2. Migrations are reviewed and applied in order.
3. Vercel environment variables are present and scoped correctly.
4. Production Auth redirect URLs match the deployed origin.
5. Smoke-test landing, login, dashboard, storage upload, and a read-only admin route.
6. Confirm logs contain no tokens, service-role keys, or private prompts.

## Rollback

Prefer a Vercel instant rollback to the previous known-good deployment. Database migrations are forward-only: deploy a corrective migration rather than editing an applied migration. If a migration introduces unsafe access, revoke the affected grants/policies first, then ship the corrective migration and redeploy the previous application version.

No production URL is considered verified until the smoke tests are run against it and recorded with the deployment commit.
