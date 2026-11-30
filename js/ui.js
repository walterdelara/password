        const screens = {
            spectator: document.getElementById("screen-spectator"),
            home: document.getElementById("screen-home"),
            draw: document.getElementById("screen-draw"),
            setup: document.getElementById("screen-setup"),
            roll: document.getElementById("screen-roll"),
            game: document.getElementById("screen-game"),
            turnSummary: document.getElementById("screen-turn-summary"),
            leaderboard: document.getElementById("screen-leaderboard")
        };

        export function showScreen(name) {
            Object.values(screens).forEach(el => el.classList.add("hidden"));
            screens[name].classList.remove("hidden");
            document.getElementById("app-header").classList.toggle("hidden", name !== "home");
            document.body.dataset.screen = name;
            document.querySelector("main").scrollTop = 0;
        }

        export function escapeHtml(str) {
            return String(str)
                .replace(/&/g, "&amp;")
                .replace(/"/g, "&quot;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;");
        }

