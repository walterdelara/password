# PASSWORD v1.2.1 — Interactive Referee and Spectator Management

Source update based on the v1.2.0 release. No database, persistent match history, or unfinished-match recovery. Both spectator invitation links remain compatible with the existing room format. Use v1.2.1 on all devices.

## New behavior
- Standard and Monitoring: clue giver controls Correct, Pass and Foul; connected referees can monitor only.
- Referee Control: host grants a single connected referee scoring authority. Clue giver can Pass and select letters, but cannot Correct or Foul, including via keyboard shortcuts. Controller can Correct, Pass, Foul. Audience never gets secret words or controls. Remote commands carry a revision, which the host validates against current gameplay state.
- During gameplay, opening management or a manual approval dialog pauses the round. Closing it resumes unless waiting for a controlling referee. Paused duration is excluded from elapsed time used for completed-round tie breaks. Controller loss pauses the round; same approved identity reconnects or host explicitly appoints a replacement or changes configuration.
- Auto-accept ON: unlocks new joins and accepts valid private invitations up to room capacity (eight pending/connected devices). Lock ON: disables automatic admission and rejects new or unapproved devices, including pending requests. Existing devices stay connected; approved same-role in-memory identities may reconnect. Both OFF: manual approval for new devices. Refreshing a spectator page creates a new identity; lock will reject it. Remove revokes device approval; Renew links revokes all approvals and invitations.
- Pairing dialog is clipped at rounded outer edges, with inner scrolling, desktop two-column layout and stacked mobile layout. Device list has bounded height and scrolls internally.

## Verification
`npm test` passed all 11 tests; JavaScript syntax checks passed. The full production build was not verified: offline npm install lacked required cached dependencies. Browser integration/layout testing was attempted but Chromium blocked navigation to the local server. Real WebRTC, timer integration and visual fit therefore require local testing before deploying. Source changes are not pushed to GitHub or Vercel.

## Local acceptance checklist
1. Back up existing repository; copy updated source without overwriting `.git`. Run `npm ci`, `npm test`, `npm run dev`.
2. Open spectator management in setup. Verify left invitation and right settings/device columns on desktop; narrow mobile stacks them. Connect multiple devices and scroll the device list; verify rounded border, no horizontal overflow, and header close remains reachable.
3. With auto-accept and lock off, confirm manual approval. Lock after approval: existing devices remain connected; new link holder is refused. Auto-accept on: lock switches off; valid new link holders enter. Test locked same-page reconnect and refresh rejection. Remove a device and renew links; verify old approvals are invalidated.
4. Standard and Monitoring: local Correct, Pass, Foul all work; referee read-only. Control: start blocked without an assigned referee. Grant control, close dialog, start; local Correct/Foul and keyboard Correct blocked, Pass and letter selection allowed. Controller has Correct/Pass/Foul; audience has neither controls nor secret word. Grant another referee control and verify previous controller loses it.
5. Open management during play: timer freezes on all devices and resumes when closed. Check manual approval pauses as well. Disconnect controller: timer pauses; reconnect same approved identity or assign replacement and resume. Confirm delay does not count toward a completed round's elapsed time. Check duplicate/stale commands and simultaneous Pass/Correct do not score the next word.
6. Test turn summaries, final results, offline local gameplay, mobile portrait/landscape, and existing full-screen preference. Run `npm run build` and `npm run preview`. Deploy only after checks pass.

Client-side permissions protect normal usage, not a deliberately modified host/browser. PeerJS signaling and real remote connectivity still need internet; no additional backend introduced.
