# PASSWORD architecture — v2.0.0

Single-page vanilla JavaScript app, Vite 7, Tailwind 3 and local assets. No database or backend. The host owns the in-memory match; all teams and cumulative results are discarded on a new match. Only preferences are persisted in browser storage.

| Module | Responsibility |
|---|---|
| `main.js`, `menu.js`, `ui.js`, `lobby.js`, `team-style.js` | Bootstrap, navigation, fullscreen, team setup and customization |
| `state.js`, `match.js`, `word-pool.js`, `words.js`, `category-words.js` | Session state, tournament standings, local words and repeat-aware deck generation |
| `draw.js`, `roles.js`, `round.js`, `results.js` | Team/role draw, timed play, letter progression, scoring and results |
| `connection.js`, `spectator.js`, `spectator-protocol.js`, `referee-policy.js`, `security-policy.js` | WebRTC host/viewer, invitation roles, filtering, authority, message validation and bounded request rate |
| `pairing-qr.js`, `vendor/qr` | Local QR generation; retain third-party notices |
| `audio.js`, `optional-libraries.js`, `effects.js` | Lazy Tone/PeerJS imports, audio and effects |
| `preferences.js`, `experience.js`, `experience-policy.js`, `toast.js`, `gameplay-select.js` | Settings, appearance, audio/feedback, notifications and custom options |
| `performance-policy.js`, `pwa.js`, `scripts/build-worker.mjs`, `scripts/build-vendor.mjs` | Stable rendering, caching, safe update eligibility, optimized fonts |

Host receives remote commands only from the designated connected referee and checks the current revision before applying an action. Audience snapshots are built by explicit allowlist and omit passwords. The host retains control unless explicitly delegated; losing the controller revokes authority. Referee and audience links use separate random secrets. No spectator setting shortcut; permissions managed by host.

Classic: one turn per team. Tournament: 2–5 rounds, rotate team order, optional alternating roles, cumulative score then total elapsed time; exact ties share first place. The letter rack is display-only; actions advance it. Existing layout, styles and mechanics remain untouched in this release. Module paths retained deliberately to minimize regressions. Strict checkJs covers four policy modules, not the entire DOM-heavy application.
