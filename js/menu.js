import { showScreen } from "./ui.js";
import { renderTeamInputs } from "./lobby.js";
const byId = id => document.getElementById(id);
const settings = byId("settings-modal");
byId("home-play-btn").addEventListener("click", () => { renderTeamInputs(); showScreen("setup"); });
byId("setup-home-btn").addEventListener("click", () => showScreen("home"));
document.querySelectorAll("[data-go-home]").forEach(button => button.addEventListener("click", () => showScreen("home")));
byId("settings-btn").addEventListener("click", () => settings.showModal());
["close-settings-btn", "settings-done-btn"].forEach(id => byId(id).addEventListener("click", () => settings.close()));
settings.addEventListener("click", e => { if (e.target === settings) { const r = settings.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) settings.close(); } });
const fullscreen = byId("fullscreen-btn");
function syncFullscreen() { fullscreen.querySelector("span").textContent = document.fullscreenElement ? "Exit" : "Enter"; }
fullscreen.addEventListener("click", async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen(); else throw new Error(); byId("fullscreen-status").textContent = ""; } catch { byId("fullscreen-status").textContent = "Full screen is unavailable in this browser."; } syncFullscreen(); });
document.addEventListener("fullscreenchange", syncFullscreen);
showScreen("home");
