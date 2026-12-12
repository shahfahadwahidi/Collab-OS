# CollabOS performance and accessibility optimization report

Date: 2026-12-12

## Measurement boundary

The requested browser measurements were not available in this environment. The Next.js server could not bind to either `0.0.0.0:3000` or `127.0.0.1:3000` (`listen EPERM`), so Lighthouse, Playwright navigation, Web Vitals, network timing, responsive screenshots, and bundle-size reports could not be collected. No FCP, LCP, CLS, INP, Lighthouse score, API latency, or bundle-size number is fabricated here.

The repository contains Playwright and the CLI is installed (`1.51.1`), but a running local origin is required for these measurements. Repeat the browser pass in a normal local/CI environment at 1440, 1280, 768, and 390 pixels with cold cache and throttled network.

## Changes made

### Loading and layout stability

- Explicitly set `display: "swap"` for Geist and Geist Mono in `src/app/layout.tsx`.
- Added `scrollbar-gutter: stable` in `src/app/globals.css` to prevent page-width jumps when dialogs or overlays open.
- Added `overflow-wrap: anywhere` to the body so long user-controlled names, URLs, and messages cannot create horizontal overflow.
- Preserved the existing responsive table wrappers rather than shrinking tables below usable touch targets.

### Client JavaScript and rendering

- Kept authenticated pages as Server Components except where interaction requires a Client Component.
- Reused one browser Supabase client instance in `src/lib/supabase/browser.ts` instead of creating a new auth/realtime client for each client-side call.
- Replaced an O(n²) in-memory creator/profile lookup in `src/components/collaboration-list.tsx` with a `Map` lookup. This does not change the database result shape and avoids repeated linear scans as collaborations grow.

### Accessibility and interaction quality

- Added a keyboard-visible “Skip to main content” link and a stable main landmark in the authenticated shell.
- Added explicit public/workspace navigation labels.
- Marked decorative navigation and notification icons `aria-hidden`.
- Added explicit submit type to the authenticated sign-out button.
- Added roving tab focus and Arrow/Home/End keyboard navigation to the shared tabs component.
- Added unique dialog title/description IDs, initial focus, focus restoration, and accessible description wiring to the shared dialog component.

## Checks actually run

| Check                      | Result                                                                       |
| -------------------------- | ---------------------------------------------------------------------------- |
| `npm run typecheck`        | PASS                                                                         |
| `npm run lint`             | PASS                                                                         |
| `npm run test -- --run`    | PASS — 5 tests                                                               |
| `npm run format:check`     | PASS                                                                         |
| `npm run build`            | FAIL — Next.js emitted a generic webpack failure without a module diagnostic |
| Local server               | BLOCKED — binding denied with `listen EPERM`                                 |
| Lighthouse                 | BLOCKED — no running local origin                                            |
| Playwright responsive pass | BLOCKED — no running local origin                                            |
| Real Web Vitals            | BLOCKED — no browser session                                                 |
| API response timing        | BLOCKED — no browser/session traffic                                         |

## Remaining bottlenecks and follow-up

- The production build must be diagnosed before deployment. The current output contains no actionable webpack module, so this needs to be rerun in a normal Node/CI environment with full build logs and the existing `.next` directory isolated per run.
- Authenticated route measurements require non-production brand, creator, and admin sessions. Public pages can be measured without credentials; private pages cannot.
- A real Lighthouse/Playwright run should capture before/after FCP, LCP, CLS, INP, transfer sizes, long tasks, horizontal overflow, dialog focus, tab keyboard behavior, and mobile screenshots.
- Image optimization is currently not measurable because the application has no `next/image`-backed remote image surface in the inspected routes. If portfolio media becomes image-heavy, use intrinsic dimensions and `next/image` with configured trusted sources.
- The existing app has several large interactive components (`admin-controls`, `demo-workflows`, and the campaign AI form). They should be split only after a bundle/profile trace identifies a meaningful cost; splitting by size alone would add complexity without a measured benefit.

Targets of Lighthouse 90+/95+ remain targets, not achieved results.

## Build verification follow-up

The previously reported build failure was diagnosed after disabling the Next.js build worker temporarily to expose the underlying compiler output. `next/font/google` was attempting to fetch Geist and Geist Mono from `fonts.googleapis.com`; DNS/network access was unavailable, so Next wrapped the error as a generic webpack failure.

The fix removes the build-time remote font dependency and uses a system font stack in `tailwind.config.ts`. The diagnostic worker setting was not retained. `CI=1 NEXT_TELEMETRY_DISABLED=1 npm run build` now passes and reports 39 generated pages with 102 kB shared First Load JS.
