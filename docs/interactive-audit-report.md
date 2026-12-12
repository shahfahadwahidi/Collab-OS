# CollabOS Interactive-Element Audit

Date: 2026-12-12

## Scope and method

The audit covered the route inventory, route source, rendered controls, server actions, links, forms, and client components. Static analysis and unit checks were run locally. A live Playwright click-through was attempted, but this execution environment does not permit the Next.js server to bind a local socket (`listen EPERM`), so runtime click results are explicitly marked blocked rather than inferred.

## Route audit

| Route                     | Status | Result                                                                                                          |
| ------------------------- | ------ | --------------------------------------------------------------------------------------------------------------- |
| `/`                       | PASS   | Loads from route source; primary CTAs now use real links.                                                       |
| `/how-it-works`           | PASS   | Static content and navigation links present.                                                                    |
| `/for-brands`             | PASS   | Static content and navigation links present.                                                                    |
| `/for-creators`           | PASS   | Static content and navigation links present.                                                                    |
| `/pricing`                | PASS   | Plan CTAs now route to registration; no payment is claimed.                                                     |
| `/login`                  | PASS\* | Form now submits to server-side Supabase action; runtime auth blocked without configured Supabase/local server. |
| `/register`               | PASS\* | Brand/creator radio selection and server-side registration form are wired.                                      |
| `/dashboard`              | PASS   | Dashboard route group is now discoverable by Next.js and CTAs route correctly.                                  |
| `/brand`                  | PASS   | Create-campaign action routes to the real draft form.                                                           |
| `/brand/campaigns`        | PASS\* | New-campaign and live draft-publish forms are wired; demo rows are clearly read-only.                           |
| `/brand/campaigns/new`    | PASS\* | Draft form uses the server action and has cancel navigation.                                                    |
| `/brand/creators`         | PASS   | Search is a real GET interaction and filters demo creator records.                                              |
| `/brand/creators/[id]`    | PASS   | Back and invite actions navigate to real destinations; unknown IDs render an empty state.                       |
| `/brand/collaborations`   | PASS   | Demo table renders with explicit demo labeling.                                                                 |
| `/brand/analytics`        | PASS   | Demo analytics has no fake export/date action.                                                                  |
| `/creator`                | PASS   | Profile action routes to `/creator/profile`; workspace links are live.                                          |
| `/creator/profile`        | PASS   | Explicit read-only connected-account empty state.                                                               |
| `/creator/discover`       | PASS\* | Niche/platform GET filters and campaign links are wired; live Supabase data required.                           |
| `/creator/campaigns/[id]` | PASS\* | Apply form uses the server action; live campaign and auth data required.                                        |
| `/creator/applications`   | PASS   | Demo table renders with demo labeling.                                                                          |
| `/creator/collaborations` | PASS   | Demo table renders with demo labeling.                                                                          |
| `/creator/earnings`       | PASS   | Presentation-only analytics; no payment action is exposed.                                                      |
| `/admin`                  | PASS\* | Admin shell loads; real moderation data requires an authorized Supabase session.                                |
| `/admin/users`            | PASS\* | Query page exists; runtime data requires admin authorization.                                                   |
| `/admin/campaigns`        | PASS\* | Query page exists; runtime data requires admin authorization.                                                   |
| `/admin/reports`          | PASS\* | Query page exists; runtime data requires admin authorization.                                                   |

`*` means source-level interaction verification passed, but live execution is blocked by missing production-like services or local socket restrictions.

## Confirmed issues fixed

- Replaced landing, brand dashboard, dashboard, and creator profile dead buttons with real navigation.
- Replaced fake login and registration success controls with server-action-backed forms.
- Added actual password and account-type fields to registration.
- Replaced pricing buttons that performed no action with registration links; payment processing remains absent by design.
- Added creator profile navigation and an explicit read-only unavailable state.
- Added creator discovery search submission and deterministic demo filtering.
- Removed fake export/date-range actions from demo table and analytics shells.
- Replaced mobile workspace menu and notification controls that had no handlers with navigable workspace links.
- Removed invalid nested link/button behavior from the brand campaigns CTA.

## Verification results

- TypeScript: PASS (`npm run typecheck`)
- ESLint: PASS with one pre-existing warning in `eslint.config.mjs` (`import/no-anonymous-default-export`)
- Prettier: PASS (`npm run format:check`)
- Unit tests: PASS (2 deterministic AI matching tests)
- Playwright: BLOCKED; Next server exits before listening because this sandbox returns `listen EPERM`
- Production build: FAIL/BLOCKED; `next build` reports webpack errors in this environment, and the installed environment lacks the required Next native compiler package for a clean production compile.
- Auth/database/file-upload/role-isolation runtime tests: BLOCKED without a configured Supabase project and runnable local server
- Responsive visual testing: BLOCKED without a browser session; source layouts include responsive Tailwind variants but were not claimed as browser-verified

## Remaining issues and limitations

- `DemoAction` and `DemoSubmit` remain in unused presentation components and should be removed or converted before those components are routed into production flows.
- Messaging and deliverable-upload components are not currently mounted by a page; their server/client boundary and storage path behavior require a dedicated integration pass.
- Admin operations require a Supabase RLS test project; source audit previously identified missing admin policies in the trust/reporting migration.
- Login and registration errors currently surface through the framework error boundary rather than an inline form error state.
- A production-like Supabase environment is required to verify auth redirects, RLS, storage policies, realtime, and server actions.

## Recommended next test run

Run with Supabase environment variables configured and a permitted local socket:

```bash
npm run dev
npm run test:e2e
```

Then execute the brand, creator, and admin journeys with separate accounts and capture browser screenshots for desktop and mobile widths.
