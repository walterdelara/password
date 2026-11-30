import { validSnapshot } from './security-policy.js';
import { spectatorRenderKey } from "./performance-policy.js";
import { loadPeer } from "./optional-libraries.js";
import { showScreen } from "./ui.js";
import { applyFullscreenPreference } from "./menu.js";
import { parseLink, randomId, PROTOCOL, quality } from "./spectator-protocol.js";
const $=id=>document.getElementById(id);
let peer, conn, pairing, generation=0, retry, watchdog, lastSeen=0, approved=false, clientId, pingId=0, outstanding=null;
const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el;};
const icon=name=>node('i','fa-solid fa-'+name);
function mark(team){const el=node('span','identity-mark');el.style.setProperty('--spectator-team-color',/^#[0-9a-f]{6}$/i.test(team?.color||'')?team.color:'#0f766e');if(/^[a-z0-9-]+$/.test(team?.icon||''))el.append(icon(team.icon));else el.textContent='#'+(team?.number??'');return el;}
function roles(el,giver,guesser){el.replaceChildren();if(!giver)return;el.append(icon('eye'),node('span','giver',giver),icon('arrow-right'),icon('eye-slash'),node('span','guesser',guesser||''));}
function phase(value){$('screen-spectator').dataset.phase=value;$('summary').hidden=value!=='turnSummary';$('final').hidden=value!=='leaderboard';$('arena').hidden=['turnSummary','leaderboard'].includes(value);$('hud').hidden=['turnSummary','leaderboard'].includes(value)||!$('team-name').textContent;}
function clearView(message){latest=null;rendered='';$('remote-controls').hidden=true;$('spectator-pause-note').hidden=true;$('active').hidden=true;$('waiting').hidden=false;$('hud-stats').hidden=true;$('timer-track').hidden=true;$('rack-panel').hidden=true;$('phase-icon').className='fa-solid fa-hourglass-half';$('letter').textContent='';$('word').textContent='';$('rack').replaceChildren();$('roles').replaceChildren();$('progress').textContent='';$('team-name').textContent='';$('team-mark').hidden=true;$('results').replaceChildren();$('summary-team').replaceChildren();$('summary-roles').replaceChildren();$('winner').textContent='';$('wait-detail').textContent='';$('title').textContent=message;phase('waiting');}
function status(message){$('status').textContent=message;$('screen-spectator').classList.toggle('connected',message==='Connected · live');}
function disconnect(){generation++;clearTimeout(retry);clearInterval(watchdog);try{conn?.close();peer?.destroy();}catch{}conn=null;peer=null;approved=false;outstanding=null;rendered='';$('spectator-quality').hidden=true;clearView('Disconnected');}
let rendered='', latest=null;
for(const b of document.querySelectorAll('[data-remote-action]'))b.addEventListener('click',()=>{if(!approved||!conn?.open||!latest?.canControl||latest.paused||latest.phase!=='playing')return;const revision=latest.revision;latest=null;for(const x of document.querySelectorAll('[data-remote-action]'))x.disabled=true;try{conn.send({type:'action',action:b.dataset.remoteAction,revision});}catch{}});
function render(d){
    if(!validSnapshot(d,pairing?.mode))return; approved=true;lastSeen=Date.now();status('Connected · live');$('spectator-quality').hidden=false;const audience=d.mode==='audience';$('spectator-word-note').textContent=audience?'Audience view · secret word hidden':'Current secret password';$('spectator-footer-note').textContent=audience?'Read-only · Audience mode':'Read-only · Referee mode · Keep this screen away from the guesser.';
    latest=d;$('spectator-pause-note').hidden=!(d.paused&&d.phase==='playing');$('spectator-pause-note').textContent=d.paused?'Paused · '+d.pauseReason:'';$('remote-controls').hidden=!d.canControl||d.phase!=='playing';$('remote-status').textContent='You control scoring';for(const b of document.querySelectorAll('[data-remote-action]'))b.disabled=!!d.paused;$('spectator-footer-note').textContent=audience?'Read-only · Audience mode':d.canControl?'Controlling referee · Keep this screen away from the guesser.':'Read-only · Referee monitoring';
    // Timer-only packets must not rebuild the rack, team badge, or standings.
    $('time').textContent=`${d.time??0}`;
    $('timer-fill').style.width=`${Math.max(0,Math.min(100,(d.time||0)/(d.duration||60)*100))}%`;
    $('timer-fill').classList.toggle('urgent',d.phase==='playing'&&d.time<=10);
    const encoded=spectatorRenderKey(d);if(encoded===rendered && $('screen-spectator').dataset.phase===d.phase)return;rendered=encoded;
    const phases={home:'Waiting for the game to begin',setup:'Waiting for the game to begin',draw:'Selecting the next team…',roll:'Waiting for the clue giver…',ready:'Waiting for the round to start…',playing:d.team};
    $('title').textContent=phases[d.phase]||'Waiting for the game';
    $('wait-detail').textContent=d.phase==='roll'?'Player roles are being selected.':d.phase==='ready'?'The clue giver is ready.':d.phase==='draw'?'The host is drawing the team order.':'';
    const totalRounds=Number(d.totalRounds)||1, matchRound=Number(d.matchRound)||1, tournament=totalRounds>1;
    const roundLabel=tournament?`ROUND ${matchRound} OF ${totalRounds}`:'';
    $('progress').textContent=d.team?[roundLabel,`TEAM ${d.turn} OF ${d.total}`].filter(Boolean).join(' · '):'';$('team-name').textContent=d.team||'';
    const team={name:d.team,number:d.identity?.number??d.teamNumber??d.turn,icon:d.identity?.icon??d.teamIcon??'',color:d.identity?.color||d.teamColor||'#0f766e'};const badge=$('team-mark');badge.replaceChildren();const m=mark(team);badge.append(...m.childNodes);badge.style.setProperty("--spectator-team-color",m.style.getPropertyValue("--spectator-team-color"));badge.hidden=!d.team;
    roles($('roles'),d.giver,d.guesser);
    const playing=d.phase==='playing';$('active').hidden=!playing;$('waiting').hidden=playing;$('hud-stats').hidden=!playing;$('timer-track').hidden=!playing;$('rack-panel').hidden=!playing;$('timer-fill').style.width=`${Math.max(0,Math.min(100,(d.time||0)/(d.duration||60)*100))}%`;$('timer-fill').classList.toggle('urgent',playing&&d.time<=10);$('phase-icon').className='fa-solid '+(d.phase==='roll'?'fa-dice':d.phase==='draw'?'fa-users':d.phase==='ready'?'fa-circle-check':'fa-hourglass-half');$('letter').textContent=playing?d.letter:'';$('word').textContent=playing?(audience?'WORD HIDDEN':d.word):'';$('word').classList.toggle('audience-word',audience);$('word').classList.toggle('long-password',!audience&&(d.word||'').length>14);
    $('time').textContent=`${d.time??0}`;$('score').textContent=`${d.score??0}/10`;
    $('rack').replaceChildren();if(playing)for(const item of d.rack||[]){const tile=node('span','tile '+(['solved','foul','passed'].includes(item.status)?item.status:'')+(item.current?' current':''),item.letter);$('rack').append(tile);}
    if(d.phase==='turnSummary'){
        const score=d.score??0;const [title,symbol,tone]=score===10?['PERFECT 10/10 SWEEP!','crown','gold']:score>=7?['Awesome Teamwork!','fire','orange']:score>=4?['Solid Round!','hands-clapping','teal']:["Time’s Up!",'hourglass-end','slate'];
        $('summary-icon').className='award '+tone;$('summary-icon').replaceChildren(icon(symbol));$('summary-title').textContent=title;$('summary-team').replaceChildren(mark(team),node('span','',[`${d.team} Finished!`,roundLabel].filter(Boolean).join(' · ')));$('summary-score').textContent=`Score: ${score} / 10`;$('summary-time').textContent=`Time Used: ${((d.elapsedMs||0)/1000).toFixed(1)}s`;roles($('summary-roles'),d.giver,d.guesser);
    }
    $('results').replaceChildren();if(d.phase==='leaderboard'){
        const ranked=d.results||[], winner=ranked[0], second=ranked[1], maxScore=10*matchRound, final=matchRound>=totalRounds;
        const tied=winner&&ranked.filter(t=>t.score===winner.score&&t.elapsedMs===winner.elapsedMs).length>1;
        $('spectator-standings-label').textContent=final?(tournament?'TOURNAMENT FINAL STANDINGS':'FINAL STANDINGS'):`ROUND ${matchRound} OF ${totalRounds} · STANDINGS`;
        $('winner').textContent=winner?(ranked.length===1?`${winner.name} — ${final?'Final':'Current'} Score`:tied?(final?'Shared first place!':'Tied for first place'):`${winner.name} ${final?'Wins!':'Leads!'}`):'Standings';
        $('tiebreaker').textContent=second&&winner.score===second.score&&winner.elapsedMs<second.elapsedMs?`Tie-breaker! Tied at ${winner.score}/${maxScore} — ${winner.name} ${final?'won':'leads'} with a faster total time!`:ranked.length===1?(final?'Match complete • Try to beat your score next time!':'Next round is ready.'):'Ranked by total score • Fastest total time breaks ties';
        ranked.forEach(team=>{const i=ranked.findIndex(t=>t.score===team.score&&t.elapsedMs===team.elapsedMs),li=node('li','rank-card rank-'+i),rank=node('span','rank-badge');if(i<3)rank.append(icon(i===0?'trophy':'medal'));else rank.textContent='#'+(i+1);const info=node('div','rank-info'),name=node('div','rank-name'),role=node('div',tournament?'round-scores':'roles');name.append(mark(team),node('span','',team.name));if(tournament){(team.roundScores||[]).forEach((score,j)=>role.append(node('span','',`R${j+1}: ${score}/10`)));}else roles(role,team.giver,team.guesser);info.append(name,role);const stats=node('div','rank-stats'),score=node('strong','',`${team.score}/${maxScore}`),time=node('span','rank-time');time.append(icon('stopwatch'),document.createTextNode(` ${(team.elapsedMs/1000).toFixed(3)}s`));stats.append(score,time);li.append(rank,info,stats);$('results').append(li);});
    }
    phase(d.phase);
}
async function connect(){
    disconnect();const token=generation; $('join').hidden=true;$('view').hidden=false;clearView('Connecting…');status('Connecting');$('spectator-rtt').textContent='Measuring…';
    let Peer;try{({Peer}=await loadPeer());}catch{if(token===generation){clearView('Connection library unavailable. Reconnecting…');status('Disconnected');retry=setTimeout(connect,3000);}return;}
    if(token!==generation)return;
    let retrying=false, deadline=Date.now()+20000;
    const again=()=>{if(token!==generation||retrying)return;retrying=true;clearView('Connection lost. Reconnecting…');status('Disconnected');$('spectator-quality').hidden=true;approved=false;clearInterval(watchdog);retry=setTimeout(connect,3000);};
    try{peer=new Peer();}catch{again();return;}
    peer.on('open',()=>{
      if(token!==generation||retrying)return;
      conn=peer.connect(pairing.room,{reliable:true,serialization:'json',metadata:{secret:pairing.secret,clientId,protocol:PROTOCOL}});
      conn.on('open',()=>{if(token!==generation||retrying)return;deadline=Date.now()+70000;clearView('Waiting for host approval…');status('Awaiting approval');});
      conn.on('data',d=>{
        if(token!==generation||retrying||!d||typeof d!=='object')return;
        if(d.type==='denied'||d.type==='removed'||d.type==='locked'){disconnect();clearView(d.type==='removed'?'The host removed this device.':d.type==='locked'?'New spectator connections are locked.':'Host declined access or invitation expired.');status(d.type==='removed'?'Removed':'Declined');return;}
        if(d.type==='pong'&&approved&&outstanding&&d.id===outstanding.id){const ms=Math.round(performance.now()-outstanding.start);outstanding=null;lastSeen=Date.now();$('spectator-rtt').textContent=`${quality(ms)} · ${ms} ms RTT`;try{conn.send({type:'quality',rtt:ms});}catch{again();}return;}
        render(d);
      });
      conn.on('close',again);conn.on('error',again);
    });
    peer.on('error',again);peer.on('disconnected',()=>{if(token===generation&&!conn?.open)again();});
    lastSeen=Date.now();watchdog=setInterval(()=>{
      if(token!==generation||retrying)return;
      if(!approved){if(Date.now()>deadline)again();return;}
      if(Date.now()-lastSeen>12000){again();return;}
      if(outstanding){if(performance.now()-outstanding.start<6000)return;$('spectator-rtt').textContent='No reply · checking…';}
      if(conn?.open){outstanding={id:++pingId,start:performance.now()};try{conn.send({type:'ping',id:outstanding.id});}catch{again();}}
    },2000);
}
function parse(value){return parseLink(value,location.href);}
$('join-form').addEventListener('submit',e=>{e.preventDefault();pairing=parse($('pair').value);if(pairing){clientId=randomId();applyFullscreenPreference();connect();}else status('Invalid pairing link');});window.addEventListener('pagehide',disconnect);
function openSpectator(){showScreen('spectator');$('spectator-quality').hidden=true;$('join').hidden=false;$('view').hidden=true;status('Not connected');}
$('home-spectator-btn').addEventListener('click',()=>{applyFullscreenPreference();openSpectator();});
$('spectator-home-btn').addEventListener('click',()=>{disconnect();pairing=null;$('pair').value='';showScreen('home');});
// A direct pairing link has no user gesture. Restore fullscreen on the first interaction.
document.addEventListener('click',e=>{if(document.body.dataset.screen==='spectator'&&!e.target.closest('#spectator-home-btn')&&!document.getElementById('fullscreen-prompt').open)applyFullscreenPreference();},true);
if(new URLSearchParams(location.hash.slice(1)).get('spectator')==='1')openSpectator();
pairing=parse(location.href);if(pairing){clientId=randomId();history.replaceState(null,'',location.pathname+location.search);openSpectator();connect();}

