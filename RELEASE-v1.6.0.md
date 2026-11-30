# PASSWORD v1.6.0 — Code Quality & Security

Baseline: approved v1.5.0 source archive. No gameplay, stylesheet, theme, scoring or storage redesign. The original 37 Node tests are retained unchanged; five new security tests bring the total to 42.

## Changes
- Strict checkJs/JSDoc on four core policy modules, new typed message validator and rate limits, host-side gating, bounded incoming snapshots and duplicate pending admission protection.
- Vercel CSP and HTTP security headers, applied to production preview as well. Legacy redirect moved to local external script so it works under CSP. Worker no-cache rule preserved.
- Additive Vitest policy tests and coverage configuration, Playwright desktop/mobile production regression suite with axe accessibility findings, GitHub Actions quality workflow. No unnecessary source module relocation.
- One-time `npm run quality:setup` upgrades ESLint and adds pinned TypeScript, Vitest, coverage, Playwright and axe development tools. The shipped original dependency lock was preserved because npm DNS resolution failed; installation of new tools and resulting lockfile generation are pending. This is not a fully locked modernized toolchain until setup succeeds. Node 22.13+ is required for the new ESLint.
- Developer documentation: architecture, security, testing, deployment, changelog, original release notes and README.

## Verified in packaging environment
- 42/42 Node tests, including the unchanged 37 original cases.
- Strict checkJs on four policy modules using TypeScript 5.8.3 available in the environment.
- Node coverage for loaded first-party JS: 98.47% lines, 88.80% branches, 92.31% functions. Unloaded DOM modules are not counted; this is not full application coverage.
- Chromium integration using mocked PeerJS/Tone, prior compiled base CSS and current source modules: theme switching, volume, toast position and dismissal, four modal sizes, two teams/two rounds, role rotation, button-only progression, cumulative standings, audience redaction, stable rack updates and lazy loading behavior.
- No fresh npm audit, modern ESLint/Vitest/Playwright package execution, production compilation, full accessibility audit, CSP enforcement on actual deployment or physical-device WebRTC verified. Run TESTING.md before publishing. GitHub workflow is included but not executed; deployment gating requires repository configuration.

No GitHub or Vercel changes were made. Future milestone: v2.0.0 stable after all manual and CI checks pass.
