import { teamMark, paintTeam } from "./team-style.js";
import { startTeamDraw } from "./draw.js";
import { state } from "./state.js";
import { sfx } from "./audio.js";
import { showScreen, escapeHtml } from "./ui.js";
import { renderTeamInputs } from "./lobby.js";
import { prepareRoleRollScreen } from "./roles.js";
import { launchConfetti } from "./effects.js";
        export function endRound(clearedAll) {
            state.isPlaying = false;
            clearInterval(state.timerInterval);

            // Record exact elapsed time (capped at round duration in ms)
            const rawElapsedMs = performance.now() - state.roundStartTimestamp;
            const maxMs = state.duration * 1000;
            const finalElapsedMs = clearedAll ? Math.min(rawElapsedMs, maxMs) : maxMs;

            const activeTeam = state.teams[state.activeTeamIndex];
            const solvedCount = state.deck.filter(d => d.status === "solved").length;

            activeTeam.score = solvedCount;
            activeTeam.elapsedMs = finalElapsedMs;
            activeTeam.deck = JSON.parse(JSON.stringify(state.deck));

            // Populate Turn Summary Screen
            document.getElementById("turn-team-pill").textContent = `${activeTeam.name} Finished!`;
            { const badge=document.getElementById("turn-team-pill"); const mark=document.createElement("span");mark.className="identity-mark";mark.innerHTML=teamMark(activeTeam);paintTeam(mark,activeTeam);badge.prepend(mark,document.createTextNode(" ")); }
            document.getElementById("turn-score-val").textContent = `${solvedCount} / 10`;
            document.getElementById("turn-time-val").textContent = `${(finalElapsedMs / 1000).toFixed(1)}s`;
            document.getElementById("turn-giver-name").textContent = activeTeam.giver;
            document.getElementById("turn-guesser-name").textContent = activeTeam.guesser;

            const headline = document.getElementById("turn-headline");
            const badgeIcon = document.getElementById("turn-badge-icon");

            if (solvedCount === 10) {
                headline.textContent = "PERFECT 10/10 SWEEP!";
                badgeIcon.className = "w-16 h-16 mx-auto rounded-2xl bg-amber-400 border-b-4 border-amber-600 text-slate-950 text-3xl flex items-center justify-center mb-3";
                badgeIcon.innerHTML = `<i class="fa-solid fa-crown"></i>`;
                sfx.playWin();
                launchConfetti();
            } else if (solvedCount >= 7) {
                headline.textContent = "Awesome Teamwork!";
                badgeIcon.className = "w-16 h-16 mx-auto rounded-2xl bg-orange-100 border-2 border-orange-300 text-orange-600 text-3xl flex items-center justify-center mb-3";
                badgeIcon.innerHTML = `<i class="fa-solid fa-fire"></i>`;
                sfx.playWin();
            } else if (solvedCount >= 4) {
                headline.textContent = "Solid Round!";
                badgeIcon.className = "w-16 h-16 mx-auto rounded-2xl bg-teal-100 border-2 border-teal-300 text-teal-700 text-3xl flex items-center justify-center mb-3";
                badgeIcon.innerHTML = `<i class="fa-solid fa-hands-clapping"></i>`;
                sfx.playTimeUp();
            } else {
                headline.textContent = "Time's Up!";
                badgeIcon.className = "w-16 h-16 mx-auto rounded-2xl bg-slate-100 border-2 border-slate-300 text-slate-700 text-3xl flex items-center justify-center mb-3";
                badgeIcon.innerHTML = `<i class="fa-solid fa-hourglass-end"></i>`;
                sfx.playTimeUp();
            }

            // Render all 10 letters and their secret words for this team
            const listEl = document.getElementById("turn-word-list");
            listEl.innerHTML = "";

            state.deck.forEach(item => {
                const row = document.createElement("div");
                let statusBadge = "";
                let rowStyle = "flex items-center justify-between px-3 py-2 rounded-xl border-2 ";

                if (item.status === "solved") {
                    rowStyle += "bg-emerald-50 border-emerald-300";
                    statusBadge = `<span class="text-xs font-black text-emerald-700 flex items-center gap-1"><i class="fa-solid fa-check"></i> SOLVED</span>`;
                } else if (item.status === "foul") {
                    rowStyle += "bg-rose-50 border-rose-300";
                    statusBadge = `<span class="text-xs font-black text-rose-700 flex items-center gap-1"><i class="fa-solid fa-ban"></i> FOUL</span>`;
                } else {
                    rowStyle += "bg-white border-slate-200";
                    statusBadge = `<span class="text-xs font-extrabold text-amber-700">${item.status === "passed" ? "PASSED" : "MISSED"}</span>`;
                }

                row.className = rowStyle;
                row.innerHTML = `
          <div class="flex items-center gap-2">
            <span class="w-6 h-6 rounded-lg bg-teal-600 font-display font-black text-white flex items-center justify-center text-xs">
              ${item.letter}
            </span>
            <span class="font-extrabold text-slate-900 tracking-wide text-xs sm:text-sm">${item.word}</span>
          </div>
          ${statusBadge}
        `;
                listEl.appendChild(row);
            });

            // Configure Next Action Button (Next Team vs Final Leaderboard)
            const nextBtn = document.getElementById("next-step-btn");
            const hasMoreTeams = state.activeTeamIndex + 1 < state.teams.length;

            if (hasMoreTeams) {
                const nextTeam = state.teams[state.activeTeamIndex + 1];
                nextBtn.innerHTML = `<i class="fa-solid fa-dice"></i> <span>Next Team</span> <i class="fa-solid fa-arrow-right"></i>`;
            } else {
                nextBtn.innerHTML = state.teams.length === 1 ? `<i class="fa-solid fa-trophy"></i> <span>View Results</span>` : `<i class="fa-solid fa-trophy"></i> <span>Compare Scores</span>`;
            }

            showScreen("turnSummary");
        }

        // Advance to next team or final comparison
        document.getElementById("next-step-btn").addEventListener("click", () => {
            if (state.activeTeamIndex + 1 < state.teams.length) {
                state.activeTeamIndex++;
                prepareRoleRollScreen();
            } else {
                showFinalLeaderboard();
            }
        });

        function showFinalLeaderboard() {
            // Sort teams: Highest score first; if tied, fastest elapsed time wins!
            const ranked = [...state.teams].sort((a, b) => {
                if (b.score !== a.score) return b.score - a.score;
                return a.elapsedMs - b.elapsedMs;
            });

            const winner = ranked[0];
            const runnerUp = ranked[1];
            const wonByTimeTiebreaker = runnerUp && winner.score === runnerUp.score && winner.elapsedMs < runnerUp.elapsedMs;

            document.getElementById("winner-headline").textContent = ranked.length === 1 ? `${winner.name} — Final Score` : `${winner.name} Wins!`;
            document.getElementById("tiebreaker-note").innerHTML = wonByTimeTiebreaker
                ? `<i class="fa-solid fa-bolt text-orange-500"></i> Tie-breaker! Tied at ${winner.score}/10 — <strong>${escapeHtml(winner.name)}</strong> won with a faster time!`
                : ranked.length === 1 ? `Round complete • Try to beat your score next time!` : `Ranked by highest score • Fastest time breaks ties`;

            const boardEl = document.getElementById("leaderboard-list");
            boardEl.innerHTML = "";

            ranked.forEach((team, rankIdx) => {
                const isFirst = rankIdx === 0;
                const rankBadgeHtml = rankIdx === 0
                    ? `<i class="fa-solid fa-trophy"></i>`
                    : rankIdx === 1 || rankIdx === 2
                        ? `<i class="fa-solid fa-medal"></i>`
                        : `#${rankIdx + 1}`;
                const card = document.createElement("div");

                card.className = isFirst
                    ? "bg-amber-50 border-2 border-amber-400 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-md"
                    : "bg-slate-50 border-2 border-slate-200 rounded-2xl p-3.5 flex items-center justify-between gap-3";

                card.innerHTML = `
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-xl ${isFirst ? "bg-amber-400 text-slate-950" : rankIdx === 1 ? "bg-slate-300 text-slate-800" : rankIdx === 2 ? "bg-orange-200 text-orange-900" : "bg-slate-200 text-slate-700"} font-black text-base flex items-center justify-center shrink-0">
              ${rankBadgeHtml}
            </div>
            <div class="min-w-0">
              <div class="font-black text-slate-900 text-base sm:text-lg truncate"><span class="identity-mark" style="background:${team.color};color:white">${teamMark(team)}</span> ${escapeHtml(team.name)}</div>
              <div class="text-xs text-slate-600 font-semibold truncate flex items-center gap-1.5">
                <i class="fa-solid fa-eye text-orange-600"></i>
                <span>${escapeHtml(team.giver)}</span>
                <span>&bull;</span>
                <i class="fa-solid fa-eye-slash text-sky-600"></i>
                <span>${escapeHtml(team.guesser)}</span>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-3 shrink-0 text-right">
            <div>
              <div class="font-display text-xl sm:text-2xl font-black ${isFirst ? "text-emerald-600" : "text-slate-900"} leading-none">
                ${team.score}<span class="text-slate-400 text-sm">/10</span>
              </div>
              <div class="text-xs font-extrabold text-teal-700 mt-1 flex items-center justify-end gap-1">
                <i class="fa-solid fa-stopwatch"></i>
                <span>${(team.elapsedMs / 1000).toFixed(1)}s</span>
              </div>
            </div>
          </div>
        `;
                boardEl.appendChild(card);
            });

            if (ranked.length > 1 || winner.score === 10) { sfx.playWin(); launchConfetti(); }
            showScreen("leaderboard");
        }

        // Play Again with same teams (starts from Team 1 Role Roll)
        document.getElementById("play-again-same-teams-btn").addEventListener("click", () => {
            state.teams.forEach(t => {
                t.giver = "";
                t.guesser = "";
                t.score = 0;
                t.elapsedMs = 0;
                t.deck = [];
            });
            state.activeTeamIndex = 0;
            startTeamDraw();
        });

        // Return to Lobby to edit teams/players
        document.getElementById("back-to-lobby-btn").addEventListener("click", () => {
            renderTeamInputs();
            showScreen("setup");
        });

