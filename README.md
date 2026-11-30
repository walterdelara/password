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
3. Choose a round duration and clue rule, then start. Multiple teams get a randomized turn order through the animated carousel.
4. Roll roles. The clue-giver holds the screen while their partner guesses. Mark correct answers, pass or foul as appropriate.
5. Compare scores when everyone has played. Highest score wins; time breaks ties.

## Run locally

Install Node.js 22.12 or newer (a supported LTS release is recommended). Open a terminal in this folder, where `package.json` is located:

```sh
npm install
npm run dev
```

Open the localhost URL printed in the terminal (normally http://localhost:5173). Do not use Live Server or double-click index.html, because this version needs Vite to resolve npm imports and compile Tailwind. `npm install` generates package-lock.json; commit that file with your source.

## Production build and checks

```sh
npm test
npm run lint
npm run build
npm run preview
```

The build creates `dist/` with all compiled styles, bundled JavaScript, fonts and icons, plus a generated service worker. Preview usually runs at http://localhost:4173. On supported browsers, use the browser installation menu to install the app. After a successful first online load and service worker installation, local gameplay is intended to work offline. Spectator mode needs a network connection and PeerJS signaling. The service worker does not cache gameplay messages. Updates normally activate after existing app tabs close; no forced mid-match reload.

Optional formatter: `npm run format`. The existing code has not been automatically reformatted. `npm test` runs dependency-free smoke tests, not full browser or WebRTC tests.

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

Push the source project to GitHub (do not commit node_modules or dist). Import or redeploy on Vercel using the Vite framework preset, `npm install` as install command, `npm run build` as build command, `dist` as output directory, and Node.js 22.x or newer supported runtime. These settings are supplied in vercel.json except the Node version, which is specified in package.json. HTTPS is needed for installation/offline service worker support outside localhost. Replace the social image meta tags with the absolute deployed game URL before sharing publicly.

Tailwind 3.4.17 is compiled with PostCSS to preserve the original Play CDN major version. Font Awesome 6.5.1, Tone 14.8.49 and PeerJS 1.5.5 retain the existing versions; fonts are installed via Fontsource. No runtime asset CDN is required. PeerJS Cloud remains an external signaling dependency. No database or Node.js backend is required.

The migration was statically checked but npm dependency installation and the complete Vite build were not available in the preparation environment. Run the commands above and verify the UI, audio, offline behavior, and actual two-device connections before deployment.

## Free for fun

This repository is shared free of charge for personal, recreational and educational enjoyment. No official affiliation, paid service or warranty is implied. This statement is not a formal open-source license; add a license if you want to grant specific reuse or redistribution permissions. Third-party assets and libraries retain their own terms.

## Optional spectator mode (WebRTC + PeerJS)
Enable Spectator mode in Match settings, copy the private pairing link to a trusted second device, and approve its request on the host. Alternatively open Spectator beneath Play and paste the link. The same spectator follows every team; only the active password and letter, rack statuses, roles, score, timer and results are sent. No database or Supabase is used. The game continues if the connection fails. The pairing controls open in a separate dialog. Turn off Spectator mode in setup or return home to close the room; re-enabling creates a new link. Approval appears in a modal. Optional automatic approval applies only to the current room and accepts valid private-link requests without prompting (up to eight pending or connected peers combined). Reconnecting requires approval unless automatic approval is enabled. Keep the spectator away from the guesser. This is a monitoring aid, not a guarantee against cheating.

Deploy the built dist folder over HTTPS (localhost is suitable for testing). PeerJS 1.5.5 is bundled through npm and uses its default cloud signaling service. Internet access is required for signaling; restrictive networks may need a TURN relay (not separately configured here). The free external service is not guaranteed. No secret words are sent before approval. Pairing links contain a random identifier and secret in the URL fragment; share privately. A host refresh ends the room.

### Unified fullscreen and spectator interface
Both game modes now use index.html and a single fullscreen preference. Legacy spectator links redirect to the main page. The desktop team list has a fixed two-by-two card viewport and Match Settings has the same panel height; additional teams scroll inside the list.
