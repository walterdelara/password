import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CATEGORIES, DIFFICULTIES, getPool, generateDeck, quota, poolStats } from '../js/word-pool.js';
import { resetMatch, recordTurn, nextRound, standings, totalRounds, winnerTitle } from '../js/match.js';
import { forMode } from '../js/spectator-protocol.js';

function seeded(seed=42){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const tiers=['easy','normal','hard'];
const makeState=(mode='tournament', rounds=3)=>({matchMode:mode,tournamentRounds:rounds,teams:[{name:'A',number:1,p1:'A1',p2:'A2'},{name:'B',number:2,p1:'B1',p2:'B2'},{name:'C',number:3,p1:'C1',p2:'C2'}]});

test('all 40 category/difficulty combinations generate valid ten-letter decks with correct difficulty quotas',()=>{
 for(const category of Object.keys(CATEGORIES))for(const difficulty of Object.keys(DIFFICULTIES)){
  const pool=getPool(category,difficulty),allowed=new Set(pool.map(x=>x.word)),usage=new Map(),random=seeded();
  assert.equal(pool.length,allowed.size);
  assert.ok(poolStats(category,difficulty).letters>=10);
  for(let turn=0;turn<12;turn++){
   const deck=generateDeck({category,difficulty,usage,random});
   assert.equal(deck.length,10);assert.equal(new Set(deck.map(x=>x.letter)).size,10);assert.equal(new Set(deck.map(x=>x.word)).size,10);
   for(const entry of deck){assert.ok(allowed.has(entry.word));assert.equal(entry.letter,entry.word[0]);assert.equal(entry.status,'pending');assert.ok(entry.hint.trim());if(category==='mixed')assert.notEqual(entry.category,'filipino');else assert.equal(entry.category,category);}
   assert.deepEqual(tiers.map(t=>deck.filter(x=>x.difficulty===t).length),quota(difficulty));
  }
 }
});
test('word selection avoids repeats whenever an all-new valid deck exists',()=>{
 const category='general',difficulty='normal',random=seeded(),usage=new Map();
 for(let i=0;i<8;i++){const deck=generateDeck({category,difficulty,usage,random});assert.ok(deck.every(x=>usage.get(x.word)===1));}
 // Artificially leave exactly ten available starting letters, with one unused word each.
 const pool=getPool('animals','normal'),unused=new Set(),letters=new Set();
 for(const w of pool){if(letters.size<10&&!letters.has(w.word[0])){letters.add(w.word[0]);unused.add(w.word);}}
 const used=new Map(pool.filter(w=>!unused.has(w.word)).map(w=>[w.word,4]));
 const deck=generateDeck({category:'animals',difficulty:'normal',usage:used,random});assert.deepEqual(new Set(deck.map(x=>x.word)),unused);
});
test('exhausted narrow pools repeat safely, never repeating letters in a turn or escaping the selected category',()=>{
 const usage=new Map(getPool('filipino','hard').map(x=>[x.word,1]));
 const deck=generateDeck({category:'filipino',difficulty:'hard',usage,random:seeded()});
 assert.ok(deck.every(x=>x.category==='filipino'&&x.difficulty==='hard'&&usage.get(x.word)===2));
 assert.equal(new Set(deck.map(x=>x.letter)).size,10);
});
test('random difficulty honors 4/3/3 quota and finds a fully unused deck when possible',()=>{
 const pool=getPool('mixed','random'),used=new Map(pool.map(x=>[x.word,5])),letters=new Set();
 const wanted=quota('random');for(let i=0;i<tiers.length;i++){let count=0;for(const x of pool){if(count<wanted[i]&&x.difficulty===tiers[i]&&!letters.has(x.word[0])){letters.add(x.word[0]);used.delete(x.word);count++;}}assert.equal(count,wanted[i]);}
 const deck=generateDeck({category:'mixed',difficulty:'random',usage:used,random:seeded()});assert.ok(deck.every(x=>used.get(x.word)===1));
});
test('tournament progression requires every team to finish, rotates turn order and accumulates scores and time',()=>{
 const state=makeState();resetMatch(state);assert.equal(totalRounds(state),3);assert.equal(nextRound(state),false);
 for(const t of state.teams){t.giver=t.p1;t.guesser=t.p2;t.giverSlot=1;assert.equal(recordTurn(state,t,t.number===1?8:6,60000-t.number*1000),true);assert.equal(recordTurn(state,t,10,1),false);}
 assert.equal(standings(state)[0].name,'A');assert.equal(nextRound(state),true);assert.deepEqual(state.teams.map(t=>t.name),['B','C','A']);assert.equal(state.matchRound,2);
 for(const t of state.teams)recordTurn(state,t,t.number===2?10:7,50000);
 assert.equal(standings(state)[0].name,'B');assert.equal(standings(state)[0].score,16);assert.deepEqual(standings(state)[0].roundScores,[6,10]);assert.equal(standings(state)[0].elapsedMs,108000);
 assert.equal(nextRound(state),true);for(const t of state.teams)recordTurn(state,t,9,40000);assert.equal(nextRound(state),false);assert.equal(standings(state)[0].score,25);
});
test('classic game remains one round and a new match clears temporary results and word usage',()=>{
 const state=makeState('classic');resetMatch(state);assert.equal(totalRounds(state),1);
 for(const t of state.teams)recordTurn(state,t,9,60000);assert.equal(nextRound(state),false);state.wordUsage.set('APPLE',1);resetMatch(state);assert.equal(state.wordUsage.size,0);assert.ok(state.teams.every(t=>t.roundResults.length===0));assert.equal(state.matchRound,1);assert.equal(state.activeTeamIndex,0);
});
test('ties use total elapsed time and identical scores/times share first place',()=>{
 const state=makeState();resetMatch(state);recordTurn(state,state.teams[0],7,30000);recordTurn(state,state.teams[1],7,20000);recordTurn(state,state.teams[2],6,10000);
 const ranked=standings(state);assert.equal(ranked[0].name,'B');assert.equal(winnerTitle(ranked),'B Wins!');assert.equal(winnerTitle(ranked,false),'B Leads!');
 state.teams[0].roundResults[0].elapsedMs=20000;assert.equal(winnerTitle(standings(state)),'Shared first place!');
});
test('role assignment slot retained per round for reliable alternating roles even with duplicate display names',()=>{
 const state=makeState();resetMatch(state);const team=state.teams[0];team.p1=team.p2='Same';team.giver='Same';team.guesser='Same';team.giverSlot=2;recordTurn(state,team,10,25000);assert.equal(team.roundResults[0].giverSlot,2);assert.equal(team.roundResults[0].round,1);
});
test('tournament payload synchronizes round totals without leaking secret words or nested answer history',()=>{
 const snapshot={phase:'leaderboard',matchRound:2,totalRounds:3,word:'SECRET',results:[{name:'A',score:18,elapsedMs:90000,roundScores:[8,10,'SECRET',{word:'SECRET'},11],deck:[{word:'SECRET'}],roundResults:[{word:'SECRET'}]}]};
 const audience=forMode(snapshot,'audience');assert.equal(audience.matchRound,2);assert.equal(audience.totalRounds,3);assert.deepEqual(audience.results[0].roundScores,[8,10]);assert.doesNotMatch(JSON.stringify(audience),/SECRET/);
 const referee=forMode(snapshot,'referee');assert.equal(referee.word,'SECRET');assert.deepEqual(referee.results[0].roundScores,[8,10]);
});
test('new gameplay configuration, next round and standings labels exist',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 for(const id of ['gameplay-options-dialog','match-type','tournament-rounds','rotate-roles','word-category','word-difficulty','next-tournament-round-btn','host-standings-label','spectator-standings-label'])assert.ok(html.includes(`id="${id}"`));
});

test('letter rack is display-only and round navigation uses the fixed Next Round label',()=>{
 const round=readFileSync(new URL('../js/round.js',import.meta.url),'utf8');
 const rack=round.slice(round.indexOf('state.deck.forEach'),round.indexOf('// Action Handlers'));
 assert.match(rack,/btn\.disabled\s*=\s*true/);
 assert.doesNotMatch(rack,/addEventListener|state\.currentIndex\s*=/);
 assert.equal([...round.matchAll(/state\.currentIndex\s*=(?!=)/g)].length,2);
 assert.doesNotMatch(round,/window\.addEventListener\("keydown"/);
 const results=readFileSync(new URL('../js/results.js',import.meta.url),'utf8');
 assert.doesNotMatch(results,/Next Round \(/);
});
