import { teamMark, paintTeam } from "./team-style.js";
import { state } from "./state.js";
import { WORD_BANK } from "./words.js";
import { sfx } from "./audio.js";
import { showScreen } from "./ui.js";
import { endRound } from "./results.js";
        function generate10LetterDeck() {
            const availableLetters = Object.keys(WORD_BANK);
            for (let i = availableLetters.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [availableLetters[i], availableLetters[j]] = [availableLetters[j], availableLetters[i]];
            }
            const chosen10 = availableLetters.slice(0, 10);

            return chosen10.map(letter => {
                const pool = WORD_BANK[letter];
                const entry = pool[Math.floor(Math.random() * pool.length)];
                return {
                    letter,
                    word: entry.word,
                    hint: entry.hint,
                    status: "pending" // 'pending' | 'passed' | 'solved' | 'foul'
                };
            });
        }

        export function startNewRound() {
            const activeTeam = state.teams[state.activeTeamIndex];
            state.deck = generate10LetterDeck();
            state.currentIndex = 0;
            state.timeLeft = state.duration;
            state.roundStartTimestamp = performance.now();
            state.isPlaying = true;

            // Update HUD labels with Active Team & Rolled Roles
            document.getElementById("hud-team-badge").textContent = activeTeam.name;
            { const badge=document.getElementById("hud-team-badge"); const mark=document.createElement("span");mark.className="identity-mark";mark.innerHTML=teamMark(activeTeam);paintTeam(mark,activeTeam);badge.prepend(mark,document.createTextNode(" ")); }
            document.getElementById("hud-giver").textContent = activeTeam.giver;
            document.getElementById("hud-guesser").textContent = activeTeam.guesser;

            renderBoard();
            updateTimerUI();
            showScreen("game");

            // Start countdown interval
            clearInterval(state.timerInterval);
            state.timerInterval = setInterval(() => {
                if (!state.isPlaying) return;
                state.timeLeft--;
                updateTimerUI();

                if (state.timeLeft <= 10 && state.timeLeft > 0) {
                    sfx.playTick(true);
                }

                if (state.timeLeft <= 0) {
                    endRound(false);
                }
            }, 1000);
        }

        function updateTimerUI() {
            const timerEl = document.getElementById("timer-display");
            const barEl = document.getElementById("timer-bar");
            const boxEl = document.getElementById("timer-box");

            timerEl.textContent = Math.max(0, state.timeLeft);
            const pct = Math.max(0, (state.timeLeft / state.duration) * 100);
            barEl.style.width = `${pct}%`;

            if (state.timeLeft <= 10) {
                timerEl.classList.add("text-rose-400");
                boxEl.classList.add("border-rose-500", "timer-urgent");
                barEl.className = "h-full bg-rose-500 transition-all duration-300";
            } else {
                timerEl.classList.remove("text-rose-400");
                boxEl.classList.remove("border-rose-500", "timer-urgent");
                barEl.className = "h-full bg-teal-500 transition-all duration-300";
            }
        }

        // Find next unsolved/unfouled letter index wrapping around
        function advanceToNextPlayable(fromIndex) {
            const total = state.deck.length;
            for (let offset = 1; offset <= total; offset++) {
                const idx = (fromIndex + offset) % total;
                const item = state.deck[idx];
                if (item.status === "pending" || item.status === "passed") {
                    state.currentIndex = idx;
                    renderBoard();
                    return;
                }
            }
            // If none left, all 10 are completed!
            endRound(true);
        }

        // Render active word card + bottom 10-letter rack
        function renderBoard() {
            const activeItem = state.deck[state.currentIndex];
            const solvedCount = state.deck.filter(d => d.status === "solved").length;

            document.getElementById("score-display").textContent = solvedCount;
            document.getElementById("active-letter-badge").textContent = activeItem.letter;

            const wordDisplay = document.getElementById("active-word-display");
            wordDisplay.textContent = activeItem.word;

            // Reset hint visibility on card change
            const hintText = document.getElementById("hint-text");
            hintText.classList.add("hidden");
            hintText.textContent = `Clue idea: "${activeItem.hint}"`;

            // Render 10-letter rack at the bottom
            const rackEl = document.getElementById("letter-rack");
            rackEl.innerHTML = "";

            state.deck.forEach((item, index) => {
                const isCurrent = index === state.currentIndex;
                const btn = document.createElement("button");
                btn.type = "button";

                let tileClasses = "relative flex flex-col items-center justify-center py-2.5 sm:py-3.5 rounded-2xl font-display font-black text-xl sm:text-2xl lg:text-3xl transition-all ";

                if (item.status === "solved") {
                    tileClasses += "bg-emerald-100 border-2 border-emerald-500 text-emerald-800";
                } else if (item.status === "foul") {
                    tileClasses += "bg-rose-100 border-2 border-rose-400 text-rose-700 opacity-75";
                } else if (isCurrent) {
                    tileClasses += "bg-teal-600 text-white border-2 border-b-4 border-teal-800 -translate-y-1 shadow-lg shadow-teal-600/30 z-10";
                } else if (item.status === "passed") {
                    tileClasses += "bg-amber-100 border-2 border-amber-400 text-amber-800 hover:bg-amber-200";
                } else {
                    tileClasses += "bg-slate-100 border-2 border-slate-300 text-slate-800 hover:border-teal-500 hover:bg-white";
                }

                const statusIconHtml = item.status === "solved"
                    ? `<i class="fa-solid fa-check"></i>`
                    : item.status === "foul"
                        ? `<i class="fa-solid fa-xmark"></i>`
                        : item.status === "passed"
                            ? `PASS`
                            : `<i class="fa-solid fa-circle text-[6px]"></i>`;

                btn.className = tileClasses;
                btn.disabled = item.status === "solved" || item.status === "foul";
                btn.setAttribute("aria-label", `${item.letter}: ${item.status}${isCurrent ? ", current" : ""}`);
                btn.innerHTML = `
          <span class="leading-none">${item.letter}</span>
          <span class="text-[10px] sm:text-[11px] font-sans font-extrabold uppercase tracking-tighter mt-1 leading-none">
            ${statusIconHtml}
          </span>
        `;

                // Allow jumping directly to any remaining letter
                if (item.status === "pending" || item.status === "passed") {
                    btn.addEventListener("click", () => {
                        state.currentIndex = index;
                        renderBoard();
                    });
                }

                rackEl.appendChild(btn);
            });
        }

        // Action Handlers
        function handleCorrect() {
            if (!state.isPlaying) return;
            state.deck[state.currentIndex].status = "solved";
            sfx.playCorrect();
            advanceToNextPlayable(state.currentIndex);
        }

        function handlePass() {
            if (!state.isPlaying) return;
            const current = state.deck[state.currentIndex];
            if (current.status === "pending") {
                current.status = "passed";
            }
            sfx.playPass();
            advanceToNextPlayable(state.currentIndex);
        }

        function handleFoul() {
            if (!state.isPlaying) return;
            state.deck[state.currentIndex].status = "foul";
            sfx.playFoul();
            advanceToNextPlayable(state.currentIndex);
        }

        document.getElementById("btn-correct").addEventListener("click", handleCorrect);
        document.getElementById("btn-pass").addEventListener("click", handlePass);
        document.getElementById("btn-foul").addEventListener("click", handleFoul);

        document.getElementById("hint-toggle-btn").addEventListener("click", () => {
            document.getElementById("hint-text").classList.toggle("hidden");
        });

        document.getElementById("end-early-btn").addEventListener("click", () => {
            endRound(false);
        });

        // Keyboard shortcuts during active gameplay
        window.addEventListener("keydown", (e) => {
            if (!state.isPlaying || e.target.closest?.("#spectator-float, #spectator-pairing, dialog")) return;
            if (e.code === "Space" || e.code === "Enter") {
                e.preventDefault();
                handleCorrect();
            } else if (e.code === "ArrowRight" || e.key.toLowerCase() === "p") {
                e.preventDefault();
                handlePass();
            }
        });

