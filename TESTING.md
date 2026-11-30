# Testing — v2.0.0

## Required local checks (PowerShell)

```powershell
npm ci
npm test
npm run test:coverage
npm run typecheck
npm run lint
npm run test:vitest
npm run coverage
npm run audit:dependencies
npm run build
npx playwright install chromium
npm run test:e2e
npm run benchmark
```

Use Node 22.19.0 and npm 11.21.3. The verified dependency lockfile already includes all tools. `quality:setup` is an optional compatibility alias for `npm ci`, not an upgrade. `npm test` retains all original Node test cases plus new security tests. Vitest is additive rather than a migration; its coverage report covers selected core modules and is separate from the larger Node suite. The Playwright tests use the actual production preview, not mocked libraries; build first. Accessibility audits attach axe JSON findings and fail on critical violations; other findings need human review. No claim of WCAG compliance.

## Manual production regression checklist

- Classic and 2–5 round tournament: team customization, category/difficulty, role rotation, pass/foul/correct, timer and tie-breakers. Letter tiles cannot select another letter. Between-round Home and Next Round are side-by-side.
- Light, dark and system appearance; Settings categories left/content right on desktop, mobile fallback. Dropdown opening does not resize dialog. Toasts slide in/out right and dismiss on click. Audio, vibration (supported devices), fullscreen, installation.
- Real devices via HTTPS: separate referee/audience QR links, manual approval, auto-accept, lock, remove, renew links, multiple viewers, only one controlling referee, pass remains enabled on host, stale commands rejected, control returns on controller loss and reconnect is monitoring-only. Opening management pauses the timer; closing resumes unless another pause exists. Audience never receives words. Confirm all messages, sound and QR work under CSP.
- Open production preview, allow worker to activate and finish caching; test offline reload and complete game with audio. Test update while playing, multiple tabs, explicit activation at home. Test legacy spectator redirect.
- Inspect DevTools Network/Console for CSP errors, verify security response headers on deployment. Audit contrast in all theme/game states, tab order, focus visibility, accessible names and screen reader announcements. Check desktop, mobile, landscape and keyboard operation. Use Lighthouse before/after under consistent conditions. No runtime speed measurements claimed for this version.

## Baseline verification (owner's Windows logs)

42 Node tests, 5 Vitest tests, 9 Playwright executions passed; one mobile full tournament test intentionally skipped. ESLint, strict checkJs for four policy modules, production build, benchmark and npm audit passed. Node coverage: 98.47% lines, 88.80% branches, 92.31% functions across measured modules, not whole-app coverage. Vitest coverage: 27.43% lines across selected modules, separate from Node. Browser audit only fails on critical Axe findings; review other attached findings. The owner subsequently confirmed manual gameplay works. Re-run all checks for the stable release. See RELEASE-v2.0.0.md for packaging verification and limitations.
