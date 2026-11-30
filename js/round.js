import { canScore } from "./referee-policy.js";
import { teamMark, paintTeam } from "./team-style.js";
import { state } from "./state.js";
import { generateDeck } from "./word-pool.js";
import { roundLabel } from "./match.js";
import { sfx } from "./audio.js";
import { showScreen } from "./ui.js";
import { endRound } from "./results.js";
        export function startNewRound() {
            if(state.isPlaying || document.body.dataset.screen!=='roll')return;
            if (!state.controllerReady) state.scoringMode = "standard";
            const activeTeam = state.teams[state.activeTeamIndex];
            if(activeTeam.roundResults?.some(r=>r.round===state.matchRound))return;
            state.deck = generateDeck({category:state.category,difficulty:state.difficulty,usage:state.wordUsage});
            state.currentIndex = 0;
            state.timeLeft = state.duration;
            state.roundStartTimestamp = performance.now();
            state.isPlaying = true;
            state.pausedMs = 0; state.pauseStarted = null; state.pauseReasons.clear(); state.revision++;
            refreshRoundControls();

            // Update HUD labels with Active Team & Rolled Roles
            document.getElementById("hud-team-badge").textContent = activeTeam.name;
            const matchBadge=document.getElementById("hud-match-round");matchBadge.textContent=roundLabel(state);matchBadge.hidden=!matchBadge.textContent;
            { const badge=document.getElementById("hud-team-badge"); const mark=document.createElement("span");mark.className="identity-mark";mark.innerHTML=teamMark(activeTeam);paintTeam(mark,activeTeam);badge.prepend(mark,document.createTextNode(" ")); }
            document.getElementById("hud-giver").textContent = activeTeam.giver;
            document.getElementById("hud-guesser").textContent = activeTeam.guesser;

            renderBoard();
            updateTimerUI();
            showScreen("game");

            // Start countdown interval
            clearInterval(state.timerInterval);
            state.timerInterval = setInterval(() => {
                if (!state.isPlaying || state.pauseReasons.size) return;
                const previousTime = state.timeLeft;
                state.timeLeft = Math.max(0, Math.ceil((state.duration * 1000 - (performance.now() - state.roundStartTimestamp - state.pausedMs)) / 1000));
                if (state.timeLeft !== previousTime) updateTimerUI();

                if (state.timeLeft !== previousTime && state.timeLeft <= 10 && state.timeLeft > 0) {
                    sfx.playTick(true);
                }

                if (state.timeLeft <= 0) {
                    endRound(false);
                }
            }, 100);
        }

        function updateTimerUI() {
            const timerEl = document.getElementById("timer-display");
            const barEl = document.getElementById("timer-bar");
            const boxEl = document.getElementById("timer-box");

            timerEl.textContent = Math.max(0, state.timeLeft);
            document.dispatchEvent(new Event("password:statechange"));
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
            wordDisplay.classList.toggle("long-password",activeItem.word.length>14);

            // Reset hint visibility on card change
            const hintText = document.getElementById("hint-text");
            hintText.classList.add("hidden");
            hintText.textContent = `Clue idea: "${activeItem.hint}"`;

            // Render 10-letter rack at the bottom
            const rackEl = document.getElementById("letter-rack");
            // Keep existing nodes for unchanged tiles; a new round resets their contents.
            while (rackEl.children.length > state.deck.length) rackEl.lastElementChild.remove();

            state.deck.forEach((item, index) => {
                const isCurrent = index === state.currentIndex;
                const btn = rackEl.children[index] || document.createElement("button");
                btn.type = "button";

                let tileClasses = "relative flex flex-col items-center justify-center py-2.5 sm:py-3.5 rounded-2xl font-display font-black text-xl sm:text-2xl lg:text-3xl transition-all ";

                if (item.status === "solved") {
                    tileClasses += "bg-emerald-100 border-2 border-emerald-500 text-emerald-800";
                } else if (item.status === "foul") {
                    tileClasses += "bg-rose-100 border-2 border-rose-400 text-rose-700 opacity-75";
                } else if (isCurrent) {
                    tileClasses += "bg-teal-600 text-white border-2 border-b-4 border-teal-800 -translate-y-1 shadow-lg shadow-teal-600/30 z-10";
                } else if (item.status === "passed") {
                    tileClasses += "bg-amber-100 border-2 border-amber-400 text-amber-800 ";
                } else {
                    tileClasses += "bg-slate-100 border-2 border-slate-300 text-slate-800 ";
                }

                const statusIconHtml = item.status === "solved"
                    ? `<i class="fa-solid fa-check"></i>`
                    : item.status === "foul"
                        ? `<i class="fa-solid fa-xmark"></i>`
                        : item.status === "passed"
                            ? `PASS`
                            : `<i class="fa-solid fa-circle text-[6px]"></i>`;

                const signature = `${item.letter}:${item.status}:${isCurrent}`;
                if (btn.dataset.signature === signature) return;
                btn.dataset.signature = signature;
                btn.className = tileClasses;
                btn.disabled = true;
                btn.setAttribute("aria-label", `${item.letter}: ${item.status}${isCurrent ? ", current" : ""}`);
                btn.innerHTML = `
          <span class="leading-none">${item.letter}</span>
          <span class="text-[10px] sm:text-[11px] font-sans font-extrabold uppercase tracking-tighter mt-1 leading-none">
            ${statusIconHtml}
          </span>
        `;

                if (!btn.parentNode) rackEl.appendChild(btn);
            });
            document.dispatchEvent(new Event("password:statechange"));
        }

        // Action Handlers
        function handleCorrect() {
            state.deck[state.currentIndex].status = "solved";
            sfx.playCorrect();
            advanceToNextPlayable(state.currentIndex);
        }

        function handlePass() {
            const current = state.deck[state.currentIndex];
            if (current.status === "pending") {
                current.status = "passed";
            }
            sfx.playPass();
            advanceToNextPlayable(state.currentIndex);
        }

        function handleFoul() {
            state.deck[state.currentIndex].status = "foul";
            sfx.playFoul();
            advanceToNextPlayable(state.currentIndex);
        }

        export function refreshRoundControls() {
            const paused = state.pauseReasons.size > 0;
            for (const action of ['correct','pass','foul']) {
                const button = document.getElementById('btn-'+action);
                button.disabled = !canScore({mode:state.scoringMode,paused,playing:state.isPlaying,source:'local',action});
            }
            document.getElementById('round-pause-note').textContent = paused ? 'Paused · '+[...state.pauseReasons].join(' · ') : state.scoringMode==='control' ? 'Correct and Foul are controlled by the referee.' : '';
        }
        export function setRoundPause(reason, enabled) {
            const was = state.pauseReasons.size > 0;
            if(enabled)state.pauseReasons.add(reason);else state.pauseReasons.delete(reason);
            const now = state.pauseReasons.size > 0;
            if(state.isPlaying && was !== now){
                if(now)state.pauseStarted=performance.now();
                else if(state.pauseStarted!==null){state.pausedMs+=performance.now()-state.pauseStarted;state.pauseStarted=null;}
                state.revision++;
            }
            refreshRoundControls();
            document.dispatchEvent(new Event("password:statechange"));
        }
        export function applyRoundAction(action, source='local', controller=false) {
            if(!canScore({mode:state.scoringMode,paused:state.pauseReasons.size>0,playing:state.isPlaying,source,controller,action}))return false;
            const elapsed=performance.now()-state.roundStartTimestamp-state.pausedMs;
            if(elapsed>=state.duration*1000){endRound(false);return false;}
            state.revision++;
            ({correct:handleCorrect,pass:handlePass,foul:handleFoul})[action]();
            return true;
        }
        document.getElementById("btn-correct").addEventListener("click", () => applyRoundAction('correct'));
        document.getElementById("btn-pass").addEventListener("click", () => applyRoundAction("pass"));
        document.getElementById("btn-foul").addEventListener("click", () => applyRoundAction("foul"));

        document.getElementById("hint-toggle-btn").addEventListener("click", () => {
            document.getElementById("hint-text").classList.toggle("hidden");
        });

        document.getElementById("end-early-btn").addEventListener("click", () => {
            if (!state.pauseReasons.size) endRound(false);
        });
