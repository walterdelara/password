        export const TEAM_THEMES = [
            { badge: "bg-orange-500 text-white", border: "border-orange-300", bg: "bg-orange-50/50" },
            { badge: "bg-teal-600 text-white", border: "border-teal-300", bg: "bg-teal-50/50" },
            { badge: "bg-sky-600 text-white", border: "border-sky-300", bg: "bg-sky-50/50" },
            { badge: "bg-emerald-600 text-white", border: "border-emerald-300", bg: "bg-emerald-50/50" },
            { badge: "bg-rose-600 text-white", border: "border-rose-300", bg: "bg-rose-50/50" },
            { badge: "bg-amber-500 text-slate-950", border: "border-amber-300", bg: "bg-amber-50/50" }
        ];

        // ==========================================
        // MULTI-TEAM TOURNAMENT STATE
        // ==========================================
        export const state = {
            teams: [
                { id: 1, number: 1, icon: "", color: "#c2410c", name: "Team 1", p1: "Player 1", p2: "Player 2", giver: "", guesser: "", score: 0, elapsedMs: 0, deck: [] }
            ],
            activeTeamIndex: 0,
            matchMode: 'classic',
            tournamentRounds: 3,
            matchRound: 1,
            rotateRoles: false,
            category: 'general',
            difficulty: 'normal',
            wordUsage: new Map(),
            duration: 60,
            clueMode: "classic", // 'classic' | 'freestyle'
            timeLeft: 60,
            roundStartTimestamp: 0,
            timerInterval: null,
            deck: [],
            currentIndex: 0,
            isPlaying: false,
            scoringMode: "standard",
            controllerReady: false,
            pauseReasons: new Set(),
            pauseStarted: null,
            pausedMs: 0,
            revision: 0,
            isRolling: false
        };

