# v1.3.2 — Modal polish

Based on v1.3.1. Gameplay, tournament rules, scoring and spectator permissions are unchanged.

- Gameplay Options dropdowns now overlay the form rather than expanding the dialog. Menus open above or below the trigger according to available space, with independent scrolling and inset rounded scrollbar styling. Escape, outside click, selection, form scrolling and viewport resizing dismiss menus.
- Gameplay Options close button now uses the spectator modal's pale gray background and dark X. Removed the header element that was inheriting the global dark navigation styling.
- Desktop spectator invitation QR display increased from up to 156px to 210px; increased spacing only inside the invitation (left) panel. The right panel and device list styles are unchanged. Mobile/short-screen fallback remains unchanged.
- Version metadata and What's New updated; no new dependencies.

Verification: 26 existing automated tests passed. Chromium isolated browser checks verified unchanged dialog bounds for all four dropdowns at 1366x768, 1024x600, 390x844 and 844x390. Spectator modal layout checked at the same sizes with eight simulated devices; desktop invitation content fits and only the device list scrolls on the right. Earlier integration run completed a two-team two-round tournament using mocked audio/PeerJS and previously compiled base CSS. Full Vite production build, actual WebRTC and offline PWA require local verification.

Run `npm ci`, `npm test`, `npm run dev`, and `npm run build` before deploying. No GitHub or Vercel changes were made.
