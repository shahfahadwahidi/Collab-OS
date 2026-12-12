# CollabOS application startup and browser testing report

Date: 2026-12-12

## Result

Browser testing is **BLOCKED by the execution environment**, not by a port collision or an application startup configuration error.

## Diagnostics

- No existing Node/Next process was running.
- No listener occupied ports 3000, 3001, 4173, or 8080.
- The project uses the existing `next dev` and `next start` scripts.
- `next.config.ts` does not override host or port binding.
- Playwright CLI is installed at version 1.51.1.
- Playwright Chromium is not installed locally; Firefox is available at `/usr/bin/firefox`.

## Startup attempts

| Command                                             | Result                               |
| --------------------------------------------------- | ------------------------------------ |
| `npm run dev`                                       | FAIL — `listen EPERM 0.0.0.0:3000`   |
| `npm run dev -- --hostname 127.0.0.1 --port 3001`   | FAIL — `listen EPERM 127.0.0.1:3001` |
| `npm run start -- --hostname 127.0.0.1 --port 3002` | FAIL — `listen EPERM 127.0.0.1:3002` |
| Minimal Node HTTP server on `127.0.0.1:0`           | FAIL — `EPERM`                       |

The minimal Node server reproduces the same error without Next.js, proving that the sandbox denies socket creation. Changing the port or host cannot resolve this restriction. No application configuration was changed.

## Browser testing result

No browser navigation, console inspection, network inspection, route testing, or refresh testing was claimed because the application never obtained a listening origin.

## Manual reproduction outside the restricted environment

From the project root:

```bash
npm install
npm run build
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Then open `http://127.0.0.1:3000` in a browser. For Playwright:

```bash
npx playwright install chromium
npm run test:e2e
```

If port 3000 is occupied on the host machine, use:

```bash
npm run dev -- --hostname 127.0.0.1 --port 3001
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3001 npx playwright test
```

The existing production build was previously verified successfully; this report concerns only the environment’s inability to bind a local socket.
