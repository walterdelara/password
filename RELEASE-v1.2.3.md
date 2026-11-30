# PASSWORD v1.2.3 — automatic referee authority recovery

- Sharing a referee or audience invitation never transfers scoring authority. All spectators join read-only. The clue giver can start and play without a referee.
- Only an explicit per-device control grant enables remote scoring. Losing the controlling connection, removing it, renewing links, or disabling spectator mode restores local scoring. Reconnecting devices do not automatically regain control. The heartbeat timeout is 15 seconds for silent connection loss; normal close events are handled immediately.
- Existing spectator-management and approval pauses are preserved. The timer continues when no pause reason remains. A brief host notification indicates unexpected control loss.
- Desktop modal maximum reduced from 880 × 680 to 760 × 560 CSS pixels. QR display and internal spacing reduced; fixed settings and independent scrolling device list retained. Small/short viewport fallback remains.

## Verification
15 Node automated tests passed. Modal-only Chromium layout checks with eight simulated devices passed at 1366×768, 1024×600, 390×844 and 844×390, using previous compiled base styles plus current source CSS. Full production build and live WebRTC connection testing not verified in this environment.

## Local verification
Run `npm ci`, `npm test`, `npm run dev`, and `npm run build`. Test no spectators, audience-only, monitoring-only, explicit controller grant, transfer, disconnect/timeout, reconnect, remove, link renewal, timer pause while modal open, and multiple devices. Test deployed HTTPS pairing with two real devices after local verification. No GitHub or Vercel changes were made by this release package.
