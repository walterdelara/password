import { enhanceGameplaySelect } from "./gameplay-select.js";
import { freeColor, teamMark, openTeamStyle } from "./team-style.js";
import { startTeamDraw } from "./draw.js";
import { state } from "./state.js";
import { resetMatch } from "./match.js";
import { CATEGORIES, DIFFICULTIES, poolStats, quota } from "./word-pool.js";
import { sfx } from "./audio.js";
import { showScreen, escapeHtml } from "./ui.js";
import { prepareRoleRollScreen } from "./roles.js";
        const teamsContainer = document.getElementById("teams-container");

        export function renderTeamInputs() {
            teamsContainer.innerHTML = "";
            document.getElementById("team-count").textContent = state.teams.length;
            state.teams.forEach((team, idx) => {
                
                const card = document.createElement("div");
                card.className = `team-custom-card border-2 rounded-2xl p-3.5 sm:p-4 transition`;

                card.style.setProperty("--team-color", team.color);
                const canRemove = state.teams.length > 1;

                card.innerHTML = `
          <div class="flex items-center justify-between gap-2 mb-2.5">
            <div class="flex items-center gap-2 flex-1">
              <button type="button" data-style-idx="${idx}" class="team-custom-mark" title="Customize team icon and color" aria-label="Customize team ${idx+1}">${teamMark(team)}</button>
              <input type="text" data-idx="${idx}" data-field="name" aria-label="Team ${idx + 1} name" maxlength="18"
                value="${escapeHtml(team.name)}" placeholder="Team Name"
                class="team-input w-full bg-white border-2 border-slate-200 rounded-xl px-3 py-1.5 text-slate-900 font-black text-sm sm:text-base focus:outline-none focus:border-teal-500 transition" />
            </div>
            ${canRemove ? `
              <button type="button" data-remove-idx="${idx}" title="Remove Team" aria-label="Remove team ${idx+1}"
                class="remove-team-btn px-2.5 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 border border-rose-300 text-rose-700 font-black text-xs uppercase transition btn-3d">
                <i class="fa-solid fa-xmark"></i>
              </button>
            ` : ""}
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">Member A</label>
              <input type="text" data-idx="${idx}" data-field="p1" aria-label="Team ${idx + 1} member A" maxlength="16"
                value="${escapeHtml(team.p1)}" placeholder="Name 1"
                class="team-input w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold text-xs sm:text-sm focus:outline-none focus:border-teal-500 transition" />
            </div>
            <div>
              <label class="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">Member B</label>
              <input type="text" data-idx="${idx}" data-field="p2" aria-label="Team ${idx + 1} member B" maxlength="16"
                value="${escapeHtml(team.p2)}" placeholder="Name 2"
                class="team-input w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-bold text-xs sm:text-sm focus:outline-none focus:border-teal-500 transition" />
            </div>
          </div>
        `;
                teamsContainer.appendChild(card);
                card.querySelector("[data-style-idx]").onclick = () => openTeamStyle(team, () => { const y=teamsContainer.scrollTop; renderTeamInputs(); teamsContainer.scrollTop=y; });
            });

            document.getElementById("add-team-btn").disabled = !freeColor();
            document.getElementById("add-team-btn").title = freeColor() ? "Add team" : "All preset colors are in use";
            // Bind live input updates
            document.querySelectorAll(".team-input").forEach(input => {
                input.addEventListener("input", (e) => {
                    const idx = parseInt(e.target.dataset.idx, 10);
                    const field = e.target.dataset.field;
                    state.teams[idx][field] = e.target.value;
                });
            });

            // Bind remove buttons
            document.querySelectorAll(".remove-team-btn").forEach(btn => {
                btn.addEventListener("click", (e) => {
                    const idx = parseInt(e.currentTarget.dataset.removeIdx, 10);
                    state.teams.splice(idx, 1);
                    renderTeamInputs();
                });
            });
        }

        // Add Team Button
        document.getElementById("add-team-btn").addEventListener("click", () => {
            const color = freeColor(); if (!color) return;
            let nextNum = 1;
            while (state.teams.some(t => t.number === nextNum || t.name === `Team ${nextNum}`)) nextNum++;
            state.teams.push({
                id: Date.now(), number: nextNum, icon: "", color,
                name: `Team ${nextNum}`,
                p1: `Player ${nextNum * 2 - 1}`,
                p2: `Player ${nextNum * 2}`,
                giver: "",
                guesser: "",
                score: 0,
                elapsedMs: 0,
                deck: []
            });
            renderTeamInputs();
            teamsContainer.scrollTop = teamsContainer.scrollHeight;
        });

        // Initial render of one team
        renderTeamInputs();

        // Timer option buttons
        document.querySelectorAll(".time-opt").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll(".time-opt").forEach(b => {
                    b.className = "time-opt py-2.5 rounded-xl border-2 border-slate-200 bg-white text-slate-700 font-extrabold text-sm hover:border-teal-400 transition btn-3d";
                });
                btn.className = "time-opt py-2.5 rounded-xl border-2 border-orange-500 bg-orange-500 text-white font-black text-sm shadow-sm transition btn-3d";
                state.duration = parseInt(btn.dataset.time, 10);
            });
        });

        // Clue mode option buttons
        document.querySelectorAll(".mode-opt").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll(".mode-opt").forEach(b => {
                    b.className = "mode-opt py-2.5 px-2 rounded-xl border-2 border-slate-200 bg-white text-slate-700 font-extrabold text-xs sm:text-sm hover:border-teal-400 transition btn-3d";
                });
                btn.className = "mode-opt py-2.5 px-2 rounded-xl border-2 border-teal-600 bg-teal-600 text-white font-black text-xs sm:text-sm shadow-sm transition btn-3d";
                state.clueMode = btn.dataset.mode;
            });
        });

        // Sound toggle
        function syncSoundPreference() {
            document.getElementById("sound-icon").className = sfx.enabled ? "fa-solid fa-volume-high text-teal-600" : "fa-solid fa-volume-xmark text-slate-400";
            document.getElementById("sound-label").textContent = sfx.enabled ? "SFX On" : "Muted";
            document.getElementById("sound-toggle").setAttribute("aria-pressed", String(sfx.enabled));
            for(const id of ["volume-master","volume-effects","volume-timer"]) document.getElementById(id).disabled = !sfx.enabled;
        }
        try { sfx.enabled = localStorage.getItem("password-game-sound") !== "off"; } catch {}
        syncSoundPreference();
        document.getElementById("sound-toggle").addEventListener("click", () => {
            sfx.enabled = !sfx.enabled;
            if (sfx.enabled) void sfx.init();
            try { localStorage.setItem("password-game-sound", sfx.enabled ? "on" : "off"); } catch {}
            syncSoundPreference();
        });

        // Rules modal
        const rulesModal = document.getElementById("rules-modal");
        document.getElementById("rules-btn").addEventListener("click", () => rulesModal.classList.remove("hidden"));
        document.getElementById("close-rules-btn").addEventListener("click", () => rulesModal.classList.add("hidden"));
        document.getElementById("got-it-rules-btn").addEventListener("click", () => rulesModal.classList.add("hidden"));

        // Compact setup dialog preserves the team list workspace.
        const option = id => document.getElementById(id);
        const optionsDialog = option('gameplay-options-dialog');
        for(const [id,values] of [['word-category',CATEGORIES],['word-difficulty',DIFFICULTIES]]){
            for(const [value,label] of Object.entries(values))option(id).add(new Option(label,value));
        }
        const syncSelects = ["match-type","tournament-rounds","word-category","word-difficulty"].map(id=>enhanceGameplaySelect(option(id)));
        function updateOptionsPreview(){
            syncSelects.forEach(sync=>sync());
            const tournament=option('match-type').value==='tournament';
            option('tournament-options').hidden=!tournament;
            const category=option('word-category').value,difficulty=option('word-difficulty').value;
            const rounds=tournament?Number(option('tournament-rounds').value):1;
            const stats=poolStats(category,difficulty),turns=state.teams.length*rounds;
            const repeatsLikely=quota(difficulty).some((n,i)=>n*turns>stats.tiers[i]);
            const desc={easy:'Familiar words.',normal:'Moderately challenging words.',hard:'Less familiar, more challenging words.',random:'Every turn receives 4 Easy, 3 Normal and 3 Hard words.'};
            option('difficulty-help').textContent=desc[difficulty]+(category==='mixed'?' Mixed combines English categories. Choose Filipino Words for Filipino.':'');
            option('word-pool-note').textContent=`${stats.words} eligible words · ${stats.letters} starting letters. ${repeatsLikely?'This match may exhaust the pool; previously used words will be reused only as needed.':'New words are prioritized across teams and rounds; letter availability can still require repeats.'}`;
        }
        option('gameplay-options-btn').addEventListener('click',()=>{
            option('match-type').value=state.matchMode;option('tournament-rounds').value=String(state.tournamentRounds);
            option('rotate-roles').checked=state.rotateRoles;option('word-category').value=state.category;option('word-difficulty').value=state.difficulty;
            updateOptionsPreview();optionsDialog.showModal();
        });
        for(const id of ['match-type','tournament-rounds','word-category','word-difficulty'])option(id).addEventListener('change',updateOptionsPreview);
        option('gameplay-options-cancel').addEventListener('click',()=>optionsDialog.close());
        option('gameplay-options-form').addEventListener('submit',e=>{
            e.preventDefault();state.matchMode=option('match-type').value;state.tournamentRounds=Number(option('tournament-rounds').value);
            state.rotateRoles=option('rotate-roles').checked;state.category=option('word-category').value;state.difficulty=option('word-difficulty').value;
            option('gameplay-options-summary').textContent=`${state.matchMode==='tournament'?`Tournament · ${state.tournamentRounds} rounds`:'Classic'} · ${CATEGORIES[state.category]} · ${DIFFICULTIES[state.difficulty]}`;
            optionsDialog.close();
        });

        // Start match: sanitize names and reset the in-memory tournament.
        document.getElementById("start-tournament-btn").addEventListener("click", () => {
            void sfx.init();
            state.teams.forEach((t, i) => {
                t.name = t.name.trim() || `Team ${i + 1}`;
                t.p1 = t.p1.trim() || `Player ${i * 2 + 1}`;
                t.p2 = t.p2.trim() || `Player ${i * 2 + 2}`;
            });
            resetMatch(state);
            startTeamDraw();
        });

