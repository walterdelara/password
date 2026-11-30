# PASSWORD v1.4.1 — Application UI refinement

Baseline: v1.4.0. No gameplay or spectator permission changes.

- Top-right notifications have no separate close icon; clicking or keyboard-activating the entire notification dismisses it. Both click and timeout use a rightward slide-out; entry slides in from the right. Reduced-motion preferences bypass the exit animation. Maximum three notifications, 4.5-second lifetime.
- Desktop Settings uses a fixed right category navigation and independently scrollable left content. Seven categories; smaller or short screens retain the original single-column settings list. The desktop layout activates at 768px wide and 480px high.
- Dark theme uses deeper navy backgrounds, differentiated slate surfaces, brighter neutral text, restrained mint accents and gold/green/orange/red status colors. QR background remains white. Light theme unchanged apart from the requested layout and notification behavior.
- No new dependencies or match persistence.

Verification: 32 existing automated tests pass. Chromium integration with simulated PeerJS/Tone.js and previously compiled base CSS completed a two-team tournament; settings, theme, volume and toast interactions passed. Full production compilation and real WebRTC/PWA behavior have not been verified here.

Local verification: npm ci; npm test; npm run dev; npm run build. GitHub and Vercel unchanged.
