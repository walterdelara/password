// All tournament data is session-only. No storage or backend is used.
export function resetMatch(state){
  state.matchRound=1;state.wordUsage=new Map();
  for(const t of state.teams){t.giver='';t.guesser='';t.giverSlot=null;t.score=0;t.elapsedMs=0;t.deck=[];t.roundResults=[];}
  state.activeTeamIndex=0;
}
export function totalRounds(state){return state.matchMode==='tournament'?state.tournamentRounds:1;}
export function recordTurn(state,team,score,elapsedMs){
  team.roundResults??=[];
  if(team.roundResults.some(r=>r.round===state.matchRound))return false;
  team.roundResults.push({round:state.matchRound,score,elapsedMs,giver:team.giver,guesser:team.guesser,giverSlot:team.giverSlot});
  return true;
}
export function standings(state){
  return state.teams.map(t=>{
    const rounds=(t.roundResults||[]).filter(r=>r.round<=state.matchRound);
    return {name:t.name,number:t.number,icon:t.icon,color:t.color,giver:t.giver,guesser:t.guesser,
      score:rounds.reduce((n,r)=>n+r.score,0),elapsedMs:rounds.reduce((n,r)=>n+r.elapsedMs,0),
      roundScores:rounds.map(r=>r.score)};
  }).sort((a,b)=>b.score-a.score||a.elapsedMs-b.elapsedMs||a.number-b.number);
}
export function nextRound(state){
  if(state.matchRound>=totalRounds(state)||state.teams.some(t=>!t.roundResults?.some(r=>r.round===state.matchRound)))return false;
  state.matchRound++;state.activeTeamIndex=0;
  // Rotate the initially drawn order so the same team is not always first.
  if(state.teams.length>1)state.teams.push(state.teams.shift());
  for(const t of state.teams){t.score=0;t.elapsedMs=0;t.deck=[];}
  return true;
}
export const roundLabel=state=>totalRounds(state)>1?`Round ${state.matchRound} of ${totalRounds(state)}`:'';
export function winnerTitle(ranked,final=true){
  const winner=ranked[0];if(!winner)return 'Standings';
  if(ranked.length===1)return `${winner.name} — ${final?'Final Score':'Current Score'}`;
  const tied=ranked.filter(t=>t.score===winner.score&&t.elapsedMs===winner.elapsedMs);
  if(tied.length>1)return final?'Shared first place!':'Tied for first place';
  return `${winner.name} ${final?'Wins!':'Leads!'}`;
}
