# Optional spectator mode — PeerJS + WebRTC

No database, Supabase project, API key or backend setup is needed. Run npm install and npm run build, then deploy dist to your static host (or let Vercel build it). On the host, choose Play, enable spectator mode in Match Settings, and copy the private pairing link to a trusted spectator. Approve the connection request (or enable automatic approval).

The spectator is now a panel inside index.html; the old spectator.html URL redirects to the main page and preserves pairing fragments. Both modes share the existing fullscreen preference saved in localStorage. A user gesture is still required by the browser on a new page load. Opening or returning from the spectator panel does not reload the page.

The host sends the active team identity (icon, color and number), roles, active password, timer, rack status and results over a WebRTC data channel. The current game remains playable when the spectator is disconnected. Do not share the private pairing link publicly. The default PeerJS signaling service is external; restrictive networks may require a TURN relay. Test on two devices before using this feature in a competition.
