import { teamMark, paintTeam } from "./team-style.js";
import { state } from "./state.js";
import { sfx } from "./audio.js";
import { showScreen } from "./ui.js";
import { renderTeamInputs } from "./lobby.js";
import { startNewRound } from "./round.js";
        export function prepareRoleRollScreen() {
            const team = state.teams[state.activeTeamIndex];
            document.getElementById("roll-team-progress").textContent =
                `Team ${state.activeTeamIndex + 1} of ${state.teams.length}`;
            document.getElementById("roll-team-title").textContent = team.name;
            { const badge=document.getElementById("roll-team-title"); const mark=document.createElement("span");mark.className="identity-mark";mark.innerHTML=teamMark(team);paintTeam(mark,team);badge.prepend(mark,document.createTextNode(" ")); }

            document.getElementById("rolled-giver-name").textContent = "???";
            document.getElementById("rolled-guesser-name").textContent = "???";

            document.getElementById("roll-action-area").classList.remove("hidden");
            document.getElementById("ready-action-area").classList.add("hidden");
            showScreen("roll");
        }

        function executeRoleRoll() {
            if (state.isRolling) return;
            state.isRolling = true;

            const team = state.teams[state.activeTeamIndex];
            const giverEl = document.getElementById("rolled-giver-name");
            const guesserEl = document.getElementById("rolled-guesser-name");
            const diceIcon = document.getElementById("roll-dice-icon");

            document.getElementById("roll-action-area").classList.add("hidden");
            document.getElementById("ready-action-area").classList.add("hidden");
            diceIcon.classList.add("animate-dice");
            document.getElementById("screen-roll").classList.add("roles-rolling");

            let ticks = 0;
            const maxTicks = document.documentElement.dataset.motion === "reduced" ? 1 : 14;
            const rollTimer = setInterval(() => {
                const flip = ticks % 2 === 0;
                giverEl.textContent = flip ? team.p1 : team.p2;
                guesserEl.textContent = flip ? team.p2 : team.p1;
                sfx.playRollTick();
                ticks++;

                if (ticks >= maxTicks) {
                    clearInterval(rollTimer);
                    diceIcon.classList.remove("animate-dice");
                    document.getElementById("screen-roll").classList.remove("roles-rolling");

                    // Final true 50/50 random pick
                    const p1IsGiver = Math.random() < 0.5;
                    team.giver = p1IsGiver ? team.p1 : team.p2;
                    team.guesser = p1IsGiver ? team.p2 : team.p1;

                    giverEl.textContent = team.giver;
                    guesserEl.textContent = team.guesser;
                    document.getElementById("hand-to-giver-label").textContent = team.giver;

                    sfx.playCorrect();
                    state.isRolling = false;
                    document.getElementById("ready-action-area").classList.remove("hidden");
                }
            }, 75);
        }

        document.getElementById("roll-roles-btn").addEventListener("click", async () => {
            await sfx.init();
            executeRoleRoll();
        });

        document.getElementById("reroll-roles-btn").addEventListener("click", async () => {
            await sfx.init();
            executeRoleRoll();
        });

        document.getElementById("back-to-setup-btn").addEventListener("click", () => {
            if (state.isRolling) return;
            renderTeamInputs();
            showScreen("setup");
        });

        // Start Round after role is rolled
        document.getElementById("start-round-btn").addEventListener("click", async () => {
            await sfx.init();
            startNewRound();
        });

