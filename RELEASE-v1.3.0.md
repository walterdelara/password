# PASSWORD v1.3.0 — Gameplay Expansion

Baseline: v1.2.3 (compact spectator modal and automatic referee authority recovery). This release is a source package, not a GitHub push or a Vercel deployment.

## Player-facing changes

In Play → Match settings → Gameplay options, choose:
- Classic (default): one timed ten-letter turn per team, preserving the original game flow.
- Tournament: 2–5 rounds (default 3 when selected). Each team plays exactly once in each round; the initial order is drawn as before and rotates by one team at the start of subsequent rounds. The same timer and clue rule apply to all teams and rounds.
- Optional alternating roles: roll roles in round 1; then switch the two members' roles each round. With rotation disabled, roll again for every turn. The first-round role reroll remains available.
- Ten word categories: General, Animals, Food & Drinks, Technology, Movies & TV, Places, Sports, Objects, Filipino Words, Mixed. Mixed combines the English categories; Filipino Words is a separate language choice. Movie/TV titles and a few other passwords may be multiword phrases.
- Four difficulty settings: Easy, Normal, Hard, Random. Random assigns exactly 4 Easy, 3 Normal and 3 Hard passwords to each turn. Difficulty labels are editorial estimates, not a guarantee of equal difficulty for every player. General/Normal retains most of the original word bank.

Round standings are cumulative. Select Next Round to continue the tournament; final standings show each team's per-round scores and total points. Score ranks first, total elapsed time second; exact ties share a rank. Standings display elapsed time to milliseconds so close tie-breakers are visible. A turn retains its ten-point maximum. A five-round tournament has a maximum of 50 points per team. Time-up and manually ended turns retain the original full-duration time rule. No saved match history or unfinished game recovery was introduced.

## Word selection

The original bank and a new curated offline bank are bundled with the game. The Mixed bank has 738 distinct English passwords; Filipino has 55. Narrow category/difficulty combinations have fewer words (as few as 18). The setup dialog displays eligible word counts and warns when repeat use is likely. Selection always uses ten distinct initial letters and the requested category/difficulty quotas. A minimum-cost letter/tier selection prioritizes unused passwords and then the least-used passwords, minimizing repeats for the current turn. It never silently switches categories or difficulty when the pool runs low. Narrow or long tournaments can repeat passwords when the constraints require it; a globally repeat-free tournament is not guaranteed. Word usage resets with each new match.

## Spectators and authority

The existing referee and audience invitations are unchanged. The same room follows all rounds and final standings. Spectators receive the current round, total rounds, cumulative scores and numeric round breakdowns. Audience payloads do not include secret passwords or prior answer histories. An authorized referee can still score remotely, and loss of authority returns scoring to the clue giver. The host remains authoritative. The existing modal, admission lock, automatic acceptance, device list scrolling, and timer pause behavior are retained.

## Implementation

- `js/category-words.js`: categorized and difficulty-tagged words with suggested clues.
- `js/word-pool.js`: category selection, deduplication, exact difficulty quota, repeat-aware deck generation, pool statistics.
- `js/match.js`: session-only match lifecycle, standings, round progression, tie handling.
- `js/lobby.js`, `js/roles.js`, `js/round.js`, `js/results.js`: setup and gameplay integration.
- `js/connection.js`, `js/spectator-protocol.js`, `js/spectator.js`: round synchronization; existing protocol remains backward-compatible at the message-field level (update both host and spectator to v1.3.0 for full tournament display).
- `css/gameplay-options.css`, `index.html`: compact options dialog, responsive progress and standings labels.
- `tests/gameplay-expansion.test.js`: ten new automated tests, including repeated generation across all 40 category/difficulty combinations.
- No new npm dependencies, no database or backend, no changes to Git/Vercel settings. Package and lockfile version updated to 1.3.0.

## Verification and remaining checks

25 Node tests pass; all source JavaScript passes syntax validation. An isolated Chromium harness using actual source HTML/JS/CSS, previously compiled base styles, mocked PeerJS and Tone.js and disabled service-worker registration completed a two-team/two-round tournament, alternate roles, cumulative standings and a simulated audience standings message. The options dialog was checked at 1366×768, 1024×600, 390×844, and 844×390. This is not a real WebRTC or production-build test. The environment's npm offline cache is missing `yocto-queue`, so `npm ci --offline` could not finish; no full Vite build or fresh service-worker test was completed here.

On your own computer, extract into a separate folder and run `npm ci`, `npm test`, `npm run dev`, then `npm run build` and `npm run preview`. Test Classic mode, all categories, multi-round mode, role rotation on/off, spectator referee control transfer/disconnect, modal pause/resume, two-device audience/referee synchronization between rounds, mobile layout with long titles and offline local gameplay after production installation. Keep the working repository untouched until these checks pass.

To publish after local tests pass: preserve `.git`, replace only source files in the existing clone, run `npm ci` and `npm run build`, review `git status` and staged diff, commit and push. Vercel deployment should follow the existing configuration. The ZIP excludes `.git`, `node_modules` and `dist`.

## Roadmap

- v1.1.0: Production optimization (existing baseline).
- v1.2.0–v1.2.3: Spectator improvements, interactive referee, compact modal and authority recovery.
- v1.3.0: Gameplay Expansion — implemented; local production and real connection verification pending.
- v1.4.0: Application experience (themes, shortcuts, notifications, volume, mobile feedback, install and update UI).
- v1.5.0: Performance optimization (measure first, lazy loading, icon/font/image optimization, caching).
- v1.6.0: Code quality and security (JSDoc, expanded tests, GitHub Actions and CSP).
- Excluded by owner: persistent match history, unfinished-game recovery, cloud database and unnecessary backend/framework migration.
