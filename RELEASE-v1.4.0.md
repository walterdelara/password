# PASSWORD v1.4.0 — Application Experience

Baseline: approved v1.3.2. All changes are local source changes; no deployment performed.

## Changes
- Light, Dark and System appearance, scoped dark palette across host and spectator screens. Light remains the default to preserve the existing appearance. Preferences saved in localStorage when available; system mode follows OS changes.
- Master (100%), effects (80%) and timer (60%) default volume, independent channel controls, existing global mute toggle. Volume scales Tone.js note velocity; no new dependency. Optional vibration defaults off, gracefully disabled on unsupported browsers.
- Top-right notifications for pairing-copy success/failure, spectator connections, control changes/recovery, connection errors, install and update events. Toasts are bounded to three and dismiss automatically; no scoring actions are triggered by them. Modal confirmation remains for destructive actions.
- Install prompt when available, browser-specific fallback instructions otherwise; installed state recognized when running standalone.
- PWA update check and notification; explicit activation only from home, never automatic reload mid-match. Waiting worker rejects explicit activation when multiple windows are open. Older versions may need their windows closed to receive this first release. Development mode does not register the worker.
- Settings grouped into Appearance, Audio & feedback, Application, About, Privacy & legal, Help & support and Developer. Spectator settings button added. F fullscreen and Escape modal/rules dismissal; Tab/Enter native focus behavior. No scoring keyboard shortcuts.
- Privacy copy and What's New updated. Package and lockfile version 1.4.0. No dependencies added.

## Verification and limitations
32 Node tests passed, including existing tournament/referee/word-bank regression coverage, theme/volume/update policy and generated service-worker activation checks. JS syntax checks passed. Isolated Chromium checks exercised theme switching, system theme changes, volume UI, top-right notification placement/dismissal and the two-team/two-round tournament. The harness uses simulated PeerJS and Tone.js, previously compiled base CSS, and does not load the real icon fonts or actual service worker. Browser navigation is blocked by the environment; real-origin persistence, actual audio/vibration, installation/update lifecycle, WebRTC and full production Vite build must be tested locally. `npm ci --offline` fails because registry cache is incomplete.

## Local validation
Extract into a separate directory; run `npm ci`, `npm test`, `npm run dev`, `npm run build`, and `npm run preview`. Verify all themes and settings at desktop/mobile sizes, reload to confirm preferences, check actual audio and vibration on supported hardware, test spectator connections and authority recovery, and verify PWA installation/offline and update flow on a deployed HTTPS origin. For a waiting update, test that active matches cannot be reloaded by the update UI and other open windows cause explicit activation to be deferred.

No database, saved matches, match history, or backend added. Next planned release: v1.5.0 Performance Optimization.
