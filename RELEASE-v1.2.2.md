# PASSWORD v1.2.2 — Simplified referee authority and spectator layout

Based on v1.2.1. No database or additional backend. No deployment performed.

- Removed the Match configuration dropdown. Referees connect with monitoring access by default. The host enables Allow gameplay control on an individual referee device; only one referee may control scoring at a time. Disabling the current controller restores player scoring; granting another transfers authority. Audience remains read-only.
- If a controlling referee disconnects, keep the pause until reconnection, replacement, or explicit Restore player control. Removal or link renewal also requires explicit restoration or replacement. The existing modal and approval pause reasons remain independent.
- Desktop modal settings and headings are fixed. The connected-device list occupies the remaining height and scrolls internally, without changing the modal size. Narrow or short screens retain an inner-body scrolling fallback so settings remain accessible; rounded outer corners stay clipped.
- Existing QR pairing, admission switches, password filtering, remote action revision validation and offline architecture preserved.

## Verification
13 Node automated tests and JavaScript syntax checks pass. Isolated Chromium layout check using the modal markup, compiled baseline styles plus updated CSS, and eight simulated referee rows confirmed the desktop list scrolls while the right panel remains fixed at 1366×768 and 1024×600. Mobile 390×844 and short landscape 844×390 retain inner scrolling. This was a layout-only harness, not a full application run. Full browser navigation was blocked by the environment and npm offline dependency installation failed because the cache lacks packages. Production build and actual WebRTC device tests remain unverified.

## Local testing
Run `npm ci`, `npm test`, `npm run dev`, and `npm run build`. Verify grant/transfer/revoke, disconnect and restore, remote scoring, timer pause on dialog open, lock/auto acceptance, and scroll with multiple devices. Test on desktop and mobile before copying into the Git repository and pushing to Vercel.
