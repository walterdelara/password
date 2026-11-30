# PASSWORD v1.5.0 — Performance Optimization

Baseline: v1.4.2. Preserves the existing gameplay, spectator roles, UI, settings and offline design.

- Dynamic imports for PeerJS and Tone.js, with shared loading and retry handling.
- Generated vendor CSS retains existing icon collections in use, font weights and language subsets while removing redundant fallback formats.
- Lossless PNG compression and duplicate asset cleanup.
- Reused letter tiles, structural spectator rendering checks, event-based publication and slower fallback polling.
- Connection timer cleanup and offline cache coverage for split chunks.
- Production asset benchmarking script (`npm run benchmark`, after building).

Verification: 37 automated tests passed on packaging. Full Vite production build, Lighthouse comparison, live WebRTC, real audio and offline PWA behavior remain unverified because dependencies are unavailable in the testing environment. No measured startup speed claim is made.

Local validation: `npm ci`, `npm test`, `npm run dev`, `npm run build`, `npm run benchmark`, `npm run preview`. Test local gameplay, spectator pairing and remote scoring, audio, themes, updates and offline reload before publishing.
