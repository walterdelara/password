# Spectator setup — v2.0.0

No database, API key or separate backend is needed. PeerJS Cloud is used for signaling; WebRTC carries game-state data. The bundled QR encoder runs locally.

1. Host: Play → Match Settings → enable Spectator mode.
2. Choose Referee (can see the current password) or Audience (cannot receive passwords).
3. Scan the displayed QR or copy the corresponding private URL and open it on another device. The spectator may also paste the link into Spectator on Home.
4. Approve the request. Auto-accept is optional and defaults off for each new room.
5. The spectator follows all teams. Use the compact spectator icon in setup/role selection/gameplay/results to manage devices. The round timer pauses while management or an approval dialog is open. Closing the dialog resumes the timer unless another pause reason remains.
6. Remove a device to terminate its current connection and block its in-memory client ID. A person with an invitation can try joining again after refreshing or using another browser. To revoke the invitation itself, choose Renew links; this disconnects everyone and creates two new private links. Share only the audience link with general viewers. Up to eight pending or connected spectators are allowed.
7. Connection quality shows measured round-trip time (RTT): under 150 ms Good, under 400 ms Fair, otherwise Slow. These are UI heuristics, not guarantees. Host quality figures are reported by the spectator.
8. Return home or turn off spectator mode to close the room. Temporary connection loss triggers a reconnect with the same in-memory identity and role-specific approval. Refreshing the page creates a new identity.

Use the same release on both devices. Older v1.1 clients must close all game tabs and reopen online to receive the updated PWA before pairing. Old invitation links cannot join a new room. A browser may need to complete its normal service worker update cycle.

## Troubleshooting
Use HTTPS (or localhost for development), make sure the devices can reach PeerJS Cloud, and try another network if signaling or ICE negotiation fails. A restrictive network may require TURN; this project does not separately configure a TURN relay. Normal local gameplay continues when spectator networking is unavailable.

## Privacy
Invitation secrets are random and held in memory; no QR URL is sent to a third-party generator. The role is determined by the matching secret on the host, not a viewer-selected display setting. Audience snapshots omit the word and use an explicit field allowlist. This is a fair-play aid, not a tamper-proof security system: the word bank is client-side and link holders or referees may share information. No matches or player records are persisted.

## Interactive referee and admission settings
- All referees monitor by default. Enable Allow gameplay control on one connected referee to delegate Correct and Foul; either party can Pass. The letter rack is display-only for everyone. Correct, Pass and Foul advance gameplay; passed words can return later. Granting control to another referee revokes the old controller. Disable the switch to restore local scoring.
- If the controller disconnects, is removed, or links are renewed, authority immediately returns to the clue giver once the host detects the loss. Reconnecting referees monitor until explicitly granted control again. Existing modal pauses remain in effect. Invitations and monitoring never require a controller to start.
- Two invitation links remain; only the host grants control. Remote commands must match the current game revision and controlling identity. Local game state is authoritative. This is not tamper-proof against modified clients.
- Auto-accept ON unlocks new connections and admits valid invitations. Lock ON turns auto-accept off, rejects new/pending unapproved devices, and allows previously approved same-role in-memory identities to reconnect. With both OFF, manual approval is required. Removing a device clears its approval. Renewing links clears all approvals.
- Desktop dialog has fixed settings and a separately scrolling device list. On narrow or short screens, the inner dialog body can also scroll to keep every setting reachable.

## Tournament mode (v1.3.0)
A single room follows all teams and rounds. The audience and referees receive the round number, total rounds, and cumulative score breakdown on standings screens. Audience payloads still exclude passwords and answer histories. Only an explicitly authorized connected referee can score; losing that connection restores local control. No new links or permissions are required for tournaments.
