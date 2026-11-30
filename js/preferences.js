const $ = id => document.getElementById(id);
const media = matchMedia('(prefers-reduced-motion: reduce)');
let motion = null;
try { motion = localStorage.getItem('password-game-motion'); } catch {}
function syncMotion() {
    const reduced = motion === 'on' || (motion !== 'off' && media.matches);
    document.documentElement.dataset.motion = reduced ? 'reduced' : 'normal';
    $('motion-toggle').setAttribute('aria-pressed', String(reduced));
    $('motion-toggle').querySelector('span').textContent = reduced ? 'On' : 'Off';
    $('motion-toggle').querySelector('i').className = `fa-solid fa-toggle-${reduced ? 'on' : 'off'}`;
}
$('motion-toggle').addEventListener('click', () => {
    motion = document.documentElement.dataset.motion === 'reduced' ? 'off' : 'on';
    try { localStorage.setItem('password-game-motion', motion); } catch {}
    syncMotion();
});
media.addEventListener('change', syncMotion);
syncMotion();
const info = {
 news: ['What’s new', `<h3>Version 1.1.0</h3><p>Production build with locally bundled fonts, icons, styles and libraries. Installable app support and offline local gameplay after the first successful online load.</p><h3>Version 1.0.0</h3><p>Optional live spectator mode, private pairing and host approval, synchronized team identities, shared fullscreen settings, responsive layouts and improved accessibility preferences.</p>`],
 privacy: ['Privacy policy', `<p class="info-date">Updated November 30, 2026</p><h3>Game information</h3><p>No account is required. Player names, team names, scores and match information are processed in the browser. This game has no dedicated database for player profiles or match history. Use nicknames if you prefer.</p><h3>Browser preferences</h3><p>Sound effects, fullscreen and reduced-motion preferences are saved locally in your browser. The app may also cache its own static files for offline play. It does not cache player names or gameplay messages in the service worker. You can remove preferences and cached files by clearing this site's stored data.</p><h3>Optional spectator mode</h3><p>Approved spectators receive team and player names, team icons and colors, the current word and letter, game status, timer, scores and results through WebRTC. PeerJS helps establish the connection. Network information, including IP addresses, may be processed or exposed during connection setup. Share private pairing links only with trusted people. Automatic approval permits valid link holders to join without another prompt.</p><h3>Third-party services</h3><p>Vercel hosts the game. PeerJS Cloud provides signaling. Libraries and fonts are bundled and served from the game website. Hosting and connection providers may receive IP addresses and technical request information and retain it according to their own practices.</p><p>This project does not include dedicated analytics or advertising code. Hosting-side settings and provider logs may differ.</p><h3>Retention and choices</h3><p>The game keeps match information in session memory; browser preferences remain until removed. Spectators may independently retain information they see. You can play without spectator mode, close the room by returning home, or clear stored preferences in your browser.</p><h3>Contact</h3><p>For privacy questions, use the developer profile or social links in Settings. External profiles are governed by their own privacy policies.</p>`],
 terms: ['Terms of use', `<h3>Playing the game</h3><p>This free, unofficial game is intended for recreational and educational use. Use respectful player names and obtain permission before sharing others’ information.</p><h3>Fair play</h3><p>Only share spectator links with trusted people. Do not use spectator access to reveal answers to guessers or disrupt another match.</p><h3>Availability</h3><p>The game is provided as is. Connections and external services may be interrupted; the spectator feature is a monitoring aid, not a guarantee against cheating.</p><h3>Third-party rights</h3><p>Third-party names, assets and libraries remain subject to their respective rights and terms. These guidelines do not grant a software redistribution license.</p>`],
 credits: ['Disclaimer & credits', `<h3>Game inspiration</h3><p>Inspired by the television game show Password. This independent project is not affiliated with or endorsed by the original show or its rights holders.</p><h3>Developer</h3><p>Walter Jake B. De Lara (L A W).</p><h3>Libraries and services</h3><p>PeerJS (WebRTC connections), Tone.js (audio), Tailwind CSS (styling), Font Awesome (icons), Google Fonts (Fredoka, Plus Jakarta Sans and Space Grotesk), and Vercel (hosting). Each retains its respective terms and licenses.</p>`],
 guide: ['Spectator connection guide', `<h3>Connect another device</h3><ol><li>Choose Play and enable Spectator mode in Match Settings.</li><li>Copy the private pairing link and open it on a trusted spectator device, or paste it into the Spectator screen.</li><li>Approve the request on the host, or enable automatic approval for trusted link holders.</li><li>Start the game. The spectator follows each team automatically.</li></ol><h3>Connection problems</h3><p>Check that both devices have internet access. Try reconnecting using the current pairing link. Restrictive networks may prevent a direct connection. Returning home on the host closes the room. Gameplay can continue without spectators.</p>`]
};
const dialog = $('settings-info');
let opener = null;
document.querySelectorAll('[data-info]').forEach(button => button.addEventListener('click', () => {
    const item = info[button.dataset.info];
    if (!item) return;
    opener = button;
    $('settings-info-title').textContent = item[0];
    $('settings-info-body').innerHTML = item[1];
    dialog.showModal();
    $('settings-info-body').scrollTop = 0;
}));
$('close-settings-info').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); }});
dialog.addEventListener('close', () => opener?.focus());
