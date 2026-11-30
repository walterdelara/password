# Deployment — v2.0.0

Repository: https://github.com/walterdelara/password.git. Keep the existing clone and its `.git` directory; the clean source ZIP excludes Git metadata. Before copying, stop the dev server and back up the existing folder, including uncommitted changes. Copy the extracted contents over the repository root and review `git status` for obsolete or unintended files. Do not delete `.git`.

Use Node 22.19.0 and npm 11.21.3 locally. Run the TESTING.md commands. No separate quality-tool installation is required. The lockfile already records the patched dependency graph. Review npm install-script warnings individually; do not blanket-approve or use force audit fixes.

## GitHub / preview release

```powershell
git status
git switch -c release/v2.0.0
git add -A
git diff --cached --stat
git diff --cached -- package.json package-lock.json .github/workflows/quality.yml vercel.json
git commit -m "Release v2.0.0 - Stable Release"
git push -u origin release/v2.0.0
```

Before committing, verify no generated files, private tokens, `.env` files, or unrelated changes are staged. Open a PR to main. The quality workflow uses Node 22.19.0 and npm 11.21.3, `npm ci`, lint, typecheck, Node and Vitest coverage, moderate-or-higher audit gate, build, Playwright and benchmark. Review reports. Configure branch protection to require the `verify` check before merging. GitHub Actions alone does not block Vercel's direct Git integration.

## Vercel

Framework Vite; Node 22.x (at least 22.19.0); install `npm ci`; build `npm run build`; output `dist`. `vercel.json` contains the install/build/output settings and unchanged security headers. Remove conflicting dashboard overrides or match them exactly. Verify the build log uses npm 11 and a compatible Node 22 runtime. If needed, configure npm 11 through the platform-supported method or a compatible custom install command; the existing `vercel.json` is unchanged. Do not assume deployment has succeeded.

Test the preview on physical devices over HTTPS before merging. Verify live signaling, audio, security response headers, installability, offline gameplay after caching, and update safeguards. After CI and manual checks pass, merge the PR, verify the production deployment and optionally tag the merged commit `v2.0.0`. If a problem occurs, revert the release commit or roll back the Vercel deployment; old PWA windows may need to close before an updated worker activates. No repository, branch, tag or deployment has been created by packaging this release.
