# PASSWORD v1.3.1 — Gameplay UI polish

Baseline: v1.3.0. No new dependencies or architectural changes.

- Four gameplay selects use locally styled disclosure lists with selected-item checks, compact spacing and inset focus outlines. Lists expand within the scrollable form, with their own height cap. Keyboard navigation and Escape dismissal are supported. The underlying selects retain the existing configuration logic.
- Gameplay options close button now uses the same nav-icon/btn-3d styling as Settings.
- Between tournament rounds, Home is on the left and Next Round is on the right, including mobile. The Next Round label no longer includes a number. Final results navigation is unchanged.
- Letter rack is display-only for all players, with existing status colors preserved. The active password changes only through valid Correct, Pass or Foul actions. Passed words cycle back as before. Removed global scoring shortcuts and their labels to honor button-only progression; normal keyboard activation of a focused action button still works. Referee authority and synchronization are unchanged.
- Version metadata and What's New updated.

Validation: automated Node tests and JavaScript syntax checks; isolated Chromium integration with mocked PeerJS/Tone.js and previously compiled base CSS. Full Vite build, actual WebRTC and PWA caching still need local verification.

Run `npm ci`, `npm test`, `npm run dev`, then `npm run build` locally. No GitHub/Vercel changes made by this package.
