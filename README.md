# PASSWORD — 10-Letter Showdown

A small, free-to-play browser party game I made for fun with my friends. One player gives clues, the other guesses passwords, and the clock keeps everyone on their toes. Play with one team or compete against several teams on the same device.

**Created by Walter Jake B. De Lara ( L A W )** · [Developer profile](https://iamlaw.vercel.app)

![PASSWORD home artwork](public/assets/images/password-preview.png)

## Inspiration

Inspired by the American television game show *Password*, created by Bob Stewart and first broadcast on CBS on October 2, 1961. This is an unofficial fan-inspired project, not an official version or an endorsed product. The ten-letter tournament format and interface are this project's own implementation. The original show and its associated rights belong to their respective owners.

Source: [Television Academy — Password](https://interviews.televisionacademy.com/shows/password).

## Play

1. Open the game and choose Play.
2. Create teams of two; click the team badge to customize its icon and color.
3. Choose a round duration and clue rule. Open **Gameplay options** for Classic or Tournament mode, word category and difficulty. Start to draw the initial team order.
4. Roll roles. The clue-giver holds the screen while their partner guesses. Mark correct answers, pass or foul as appropriate. Tournament mode can alternate roles automatically after the first round.
5. Compare scores when everyone has played. In Tournament mode, advance from the standings to the next round. Highest cumulative score wins; total elapsed time breaks ties. Exact ties share first place.

## Run locally

Use Node.js 22.19.0 and npm 11.21.3 (the locally verified toolchain). Install npm with `npm install --global npm@11.21.3` if needed. Open a terminal in this folder, where `package.json` is located:

```sh
npm ci
npm run dev
```

Open the localhost URL printed in the terminal (normally http://localhost:5173). Do not use Live Server or double-click index.html, because this version needs Vite to resolve npm imports and compile Tailwind. The verified `package-lock.json` is included. Use `npm ci` for reproducible installation; commit manifest and lockfile together only when intentionally updating dependencies.

## Production build and checks

```sh
npm test
npm run lint
npm run build
npm run preview
```

The build creates `dist/` with all compiled styles, bundled JavaScript, fonts and icons, plus a generated service worker. Preview usually runs at http://localhost:4173. On supported browsers, use the browser installation menu to install the app. After a successful first online load and service worker installation, local gameplay is intended to work offline. Spectator mode needs a network connection and PeerJS signaling. The service worker does not cache gameplay messages. Updates normally activate after existing app tabs close; no forced mid-match reload.

Optional formatter: `npm run format`. The existing code has not been automatically reformatted. `npm test` runs 42 Node regression tests; Vitest and Playwright provide additional checks. See TESTING.md.

## Structure

```text
password-game/
├── index.html
├── css/             # Tailwind input, local vendor styles, existing game styles
├── js/              # existing vanilla JS modules and PWA registration
├── public/          # images, app icons, manifest and legacy spectator redirect
├── scripts/         # production service worker generator
├── tests/           # smoke tests
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── eslint.config.js
├── vercel.json
└── README.md
```

## Deployment

Push the source project to GitHub (do not commit node_modules or dist). Import or redeploy on Vercel using the Vite framework preset, `npm ci` as install command, `npm run build` as build command, `dist` as output directory, and Node.js 22.x runtime (at least 22.19.0). These settings are supplied in vercel.json except the Node version, which is specified in package.json. HTTPS is needed for installation/offline service worker support outside localhost. Replace the social image meta tags with the absolute deployed game URL before sharing publicly.

Tailwind 3.4.17 is compiled with PostCSS to preserve the original Play CDN major version. Font Awesome 6.5.1, Tone 14.8.49 and PeerJS 1.5.5 retain the existing versions; fonts are installed via Fontsource. No runtime asset CDN is required. PeerJS Cloud remains an external signaling dependency. No database or Node.js backend is required.

The owner verified the v1.6.0 production build, automated checks and manual gameplay before the stable release. Rebuild and verify v2.0.0 before deploying. Run the commands above and verify the UI, audio, offline behavior, and actual two-device connections before deployment.

## Free for fun

This repository is shared free of charge for personal, recreational and educational enjoyment. No official affiliation, paid service or warranty is implied. This statement is not a formal open-source license; add a license if you want to grant specific reuse or redistribution permissions. Third-party assets and libraries retain their own terms.

## Optional spectator mode (WebRTC + PeerJS) — v1.3.0

Separate private referee and audience invitations, locally generated QR codes, host approval or optional automatic acceptance, a connected-device list, measured round-trip time, individual removal and invitation renewal. Audience snapshots do not contain the secret password. See [Spectator setup](SPECTATOR-SETUP.md) for detailed usage, compatibility and limitations.

### Unified fullscreen and spectator interface
Both game modes now use index.html and a single fullscreen preference. Legacy spectator links redirect to the main page. The desktop team list has a fixed two-by-two card viewport and Match Settings has the same panel height; additional teams scroll inside the list.

### v1.2.1
Interactive referee scoring, admission lock and two-panel spectator management. See SPECTATOR-SETUP.md for permission and pause rules.

### v1.2.2
Per-device referee authority replaces the match configuration dropdown. The desktop modal keeps settings fixed and only the device list scrolls; compact screens retain a content-scroll fallback.

### v1.2.3
Automatic local scoring recovery on controller loss; spectator invitations never require a controller. Compact desktop management dialog (760 × 560 CSS pixels maximum), with independent device-list scrolling.

### v1.3.0
Classic and multi-round Tournament modes, configurable word categories and difficulty, repeat-aware word selection, optional role rotation, and synchronized cumulative standings. See `RELEASE-v1.3.0.md`.

## Application experience (v1.4.0)

Open Settings to select Light, Dark or System appearance, set master/effects/timer volume, mute audio, enable supported-device vibration, install the PWA, or check for updates. Preferences are local to this browser and do not store matches. The spectator Settings shortcut was removed in v1.4.2. Notifications appear in the top-right corner. F toggles fullscreen when not editing text or using a modal; Escape closes the active dialog or Rules. Gameplay remains button-only (Correct, Pass, Foul), with no manual letter jumps.

A waiting service worker can be activated explicitly from Settings when the host has returned home. The worker refuses explicit activation when other application windows are open. Existing installations running a pre-v1.4.0 worker may need all older app windows closed before this update becomes available. No automatic forced reload is performed during gameplay.

## UI refinement (v1.4.1)
Top-right click-to-dismiss sliding toasts, desktop settings categories on the right, mobile stacked settings, and refined dark palette. See RELEASE-v1.4.1.md.

## Settings layout (v1.4.2)
Desktop categories on the left, settings content on the right. Spectator settings shortcut removed; mobile layout and existing preferences retained. See RELEASE-v1.4.2.md.

## v2.0.0 stable release

The latest owner-tested v1.6.0 repository is the baseline. The lockfile includes ESLint 10.16.0, TypeScript 5.9.3, Vitest and Coverage V8 4.1.12, Playwright 1.60.0 and Axe 4.11.1. No separate dependency upgrade is necessary. `npm run quality:setup` is a compatibility alias for `npm ci`; it does not downgrade Vitest. CI uses Node 22.19.0 and npm 11.21.3, installs from the committed lockfile and checks that it has not changed. See [Testing](TESTING.md), [Architecture](ARCHITECTURE.md), [Security](SECURITY.md), [Deployment](DEPLOYMENT.md) and [Release notes](RELEASE-v2.0.0.md).
