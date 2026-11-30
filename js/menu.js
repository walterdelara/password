import { sfx } from "./audio.js";
import { showScreen } from "./ui.js";
import { renderTeamInputs } from "./lobby.js";
const byId = id => document.getElementById(id);
const settings = byId("settings-modal");
const prompt = byId("fullscreen-prompt");
const fullscreen = byId("fullscreen-btn");
const preferenceKey = "password-game-fullscreen-preference";
let preference = null;
try { preference = localStorage.getItem(preferenceKey); } catch { /* Storage may be blocked. */ }
function rememberPreference(value) {
    preference = value;
    try { localStorage.setItem(preferenceKey, value); } catch { /* Keep preference for this session. */ }
}
function supportsFullscreen() {
    return typeof document.documentElement.requestFullscreen === "function" && document.fullscreenEnabled !== false;
}
function syncFullscreen() {
    const active = Boolean(document.fullscreenElement);
    fullscreen.querySelector("span").textContent = active ? "Exit" : "Enter";
    fullscreen.querySelector("i").className = active ? "fa-solid fa-compress" : "fa-solid fa-expand";
    fullscreen.setAttribute("aria-pressed", String(active));
}
let enteringFullscreen = false;
async function enterFullscreen() {
    if (enteringFullscreen) return;
    enteringFullscreen = true;
    try {
        if (!document.fullscreenElement) {
            if (!supportsFullscreen()) throw new Error("Unsupported fullscreen");
            await document.documentElement.requestFullscreen();
        }
        byId("fullscreen-status").textContent = "";
    } catch {
        byId("fullscreen-status").textContent = "Fullscreen is unavailable or was blocked by this browser.";
    }
    enteringFullscreen = false;
    syncFullscreen();
}
export function applyFullscreenPreference() {
    try { preference = localStorage.getItem(preferenceKey) || preference; } catch {}
    if (preference === "fullscreen" && !document.fullscreenElement && supportsFullscreen()) void enterFullscreen();
}
byId("home-play-btn").addEventListener("click", () => {
    // A fresh user gesture is required even when a preference is remembered.
    applyFullscreenPreference();
    void sfx.init();
    renderTeamInputs();
    showScreen("setup");
});
byId("setup-home-btn").addEventListener("click", () => showScreen("home"));
document.querySelectorAll("[data-go-home]").forEach(button => button.addEventListener("click", () => showScreen("home")));
byId("settings-btn").addEventListener("click", () => settings.showModal());
byId("close-settings-btn").addEventListener("click", () => settings.close());
settings.addEventListener("click", e => { if (e.target === settings) { const r = settings.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) settings.close(); } });
fullscreen.addEventListener("click", async () => {
    if (document.fullscreenElement) {
        try { await document.exitFullscreen(); rememberPreference("normal"); byId("fullscreen-status").textContent = ""; }
        catch { byId("fullscreen-status").textContent = "Unable to exit fullscreen."; }
    } else {
        rememberPreference("fullscreen");
        await enterFullscreen();
    }
    syncFullscreen();
});
byId("fullscreen-accept").addEventListener("click", () => {
    rememberPreference("fullscreen");
    prompt.close();
    void enterFullscreen();
});
function declineFullscreen() { rememberPreference("normal"); prompt.close(); }
byId("fullscreen-decline").addEventListener("click", declineFullscreen);
prompt.addEventListener("cancel", e => { e.preventDefault(); declineFullscreen(); });
document.addEventListener("fullscreenchange", syncFullscreen);
showScreen("home");
syncFullscreen();
if (preference !== "fullscreen" && preference !== "normal" && supportsFullscreen()) prompt.showModal();
