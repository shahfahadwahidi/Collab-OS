# CollabOS Complete End-to-End Browser Testing Report

Date: 2026-12-12

## Result

Browser testing is **BLOCKED by the execution environment**. No route was marked PASS because the application could not bind to a local TCP port, so Playwright could not open a page or collect browser console/network evidence.

The current repository contains **38 route files**, not 40. The route inventory below was generated from `src/app/**/page.*` and includes dynamic routes.

## Startup evidence

Commands attempted:

```bash
npm run test:e2e
npm run dev
npx next dev --hostname 127.0.0.1 --port 3100
```

Observed errors:

```text
Error: Process from config.webServer exited early.
Error: listen EPERM: operation not permitted 0.0.0.0:3000
Error: listen EPERM: operation not permitted 127.0.0.1:3100
```

The alternative host and port produce the same `EPERM`, so this is not evidence of a port collision on port 3000. The app never reached a state where a browser could connect.

## Route coverage

All 38 routes are BLOCKED for browser execution under this environment.

| Route                        | Expected coverage                             | Status  |
| ---------------------------- | --------------------------------------------- | ------- |
| `/`                          | Landing page, links, responsive layout        | BLOCKED |
| `/how-it-works`              | Public content and navigation                 | BLOCKED |
| `/for-brands`                | Public content and navigation                 | BLOCKED |
| `/for-creators`              | Public content and navigation                 | BLOCKED |
| `/pricing`                   | Pricing content and navigation                | BLOCKED |
| `/login`                     | Form validation, auth errors, focus behavior  | BLOCKED |
| `/register`                  | Role selection, validation, registration flow | BLOCKED |
| `/forgot-password`           | Reset request and error states                | BLOCKED |
| `/update-password`           | Password update flow                          | BLOCKED |
| `/onboarding`                | Protected role onboarding                     | BLOCKED |
| `/dashboard`                 | Protected dashboard redirect/isolation        | BLOCKED |
| `/brand`                     | Brand overview                                | BLOCKED |
| `/brand/profile`             | Brand profile editing                         | BLOCKED |
| `/brand/campaigns`           | Campaign list, filters, actions               | BLOCKED |
| `/brand/campaigns/new`       | Campaign creation and validation              | BLOCKED |
| `/brand/campaigns/[id]/edit` | Campaign editing                              | BLOCKED |
| `/brand/collaborations`      | Active collaborations                         | BLOCKED |
| `/brand/applications`        | Application review                            | BLOCKED |
| `/brand/creators`            | Creator search and filtering                  | BLOCKED |
| `/brand/creators/[id]`       | Creator detail and invitation                 | BLOCKED |
| `/brand/analytics`           | Brand analytics                               | BLOCKED |
| `/brand/trust`               | Brand trust indicators                        | BLOCKED |
| `/creator`                   | Creator overview                              | BLOCKED |
| `/creator/profile`           | Profile creation/editing                      | BLOCKED |
| `/creator/portfolio`         | Portfolio management and upload               | BLOCKED |
| `/creator/discover`          | Campaign discovery/search/filtering           | BLOCKED |
| `/creator/campaigns/[id]`    | Campaign details and application              | BLOCKED |
| `/creator/applications`      | Application status management                 | BLOCKED |
| `/creator/invitations`       | Invitation responses                          | BLOCKED |
| `/creator/collaborations`    | Active collaborations                         | BLOCKED |
| `/creator/earnings`          | Supported earnings view                       | BLOCKED |
| `/creator/trust`             | Creator trust indicators                      | BLOCKED |
| `/collaborations/[id]`       | Shared collaboration workspace                | BLOCKED |
| `/admin`                     | Admin overview and authorization              | BLOCKED |
| `/admin/users`               | User management                               | BLOCKED |
| `/admin/campaigns`           | Campaign moderation                           | BLOCKED |
| `/admin/reports`             | Reports and disputes                          | BLOCKED |
| `/admin/audit`               | Audit log review                              | BLOCKED |

## Existing automated browser coverage

The repository has two Playwright tests in `tests/e2e/public-navigation.spec.ts` covering:

- Landing page → How it works navigation.
- Login page visibility and keyboard focus.

They were not executed successfully because Playwright’s configured `webServer` exited before startup. This is **BLOCKED**, not PASS.

## Evidence not collected

Because no page loaded, the following could not be tested:

- Browser console errors.
- Failed network requests.
- Runtime exceptions and hydration warnings.
- Broken images.
- Direct URL navigation and refresh behavior.
- Authenticated creator, brand, and admin workflows.
- Buttons, forms, filters, dialogs, pagination, uploads, and status transitions.
- Responsive layouts at desktop, tablet, and mobile widths.

## Environment diagnosis

The same process-level `EPERM` occurs on the default host/port and an explicit loopback host/alternate port. This strongly indicates a sandbox or terminal networking restriction. It is not enough evidence to diagnose an application routing defect.

## Manual reproduction

From the project root on a normal developer machine:

```bash
npm install
npm run dev
npm run test:e2e
```

If port 3000 is occupied, use:

```bash
npx next dev --hostname 127.0.0.1 --port 3100
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3100 npx playwright test
```

Run the authenticated workflows with isolated non-production accounts and the required Supabase test environment variables documented in `tests/integration/README.md`.

## Conclusion

No browser testing success is claimed. The application requires a permitted local server/browser environment before the requested route and interaction audit can be completed.
