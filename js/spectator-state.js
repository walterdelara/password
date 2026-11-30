// Only the active word is ever included; no future deck or hints.
export function makeSnapshot(state, screen, rolesReady) {
    const team = state.teams[state.activeTeamIndex];
    const base = {phase:screen, total:state.teams.length};
    if (screen === 'home' || screen === 'setup' || screen === 'draw') return base;
    if (screen === 'leaderboard') return {...base, results:[...state.teams].sort((a,b)=>b.score-a.score||a.elapsedMs-b.elapsedMs).map(t=>({name:t.name,score:t.score,elapsedMs:t.elapsedMs}))};
    if (!team) return base;
    const info = {...base, team:team.name, teamIndex:state.activeTeamIndex+1};
    if (screen === 'roll') return rolesReady ? {...info, giver:team.giver,guesser:team.guesser,phase:'ready'} : info;
    if (screen === 'turnSummary') return {...info,giver:team.giver,guesser:team.guesser,score:team.score,elapsedMs:team.elapsedMs};
    if (screen === 'game' && state.isPlaying && state.timeLeft > 0) {
        const item = state.deck[state.currentIndex];
        if (item) return {...info,giver:team.giver,guesser:team.guesser,letter:item.letter,word:item.word,index:state.currentIndex+1,score:state.deck.filter(d=>d.status==='solved').length,time:state.timeLeft,duration:state.duration};
    }
    return {...info,phase:'waiting'};
}
