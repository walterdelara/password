import { Peer } from "peerjs";
import { showScreen } from "./ui.js";
import { applyFullscreenPreference } from "./menu.js";
const $=id=>document.getElementById(id);
let peer, conn, pairing, generation=0, retry, watchdog, lastSeen=0, approved=false;
const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el;};
const icon=name=>node('i','fa-solid fa-'+name);
function mark(team){const el=node('span','identity-mark');el.style.setProperty('--spectator-team-color',/^#[0-9a-f]{6}$/i.test(team?.color||'')?team.color:'#0f766e');if(/^[a-z0-9-]+$/.test(team?.icon||''))el.append(icon(team.icon));else el.textContent='#'+(team?.number??'');return el;}
function roles(el,giver,guesser){el.replaceChildren();if(!giver)return;el.append(icon('eye'),node('span','giver',giver),icon('arrow-right'),icon('eye-slash'),node('span','guesser',guesser||''));}
function phase(value){$('screen-spectator').dataset.phase=value;$('summary').hidden=value!=='turnSummary';$('final').hidden=value!=='leaderboard';$('arena').hidden=['turnSummary','leaderboard'].includes(value);$('hud').hidden=['turnSummary','leaderboard'].includes(value)||!$('team-name').textContent;}
function clearView(message){$('active').hidden=true;$('waiting').hidden=false;$('hud-stats').hidden=true;$('timer-track').hidden=true;$('rack-panel').hidden=true;$('phase-icon').className='fa-solid fa-hourglass-half';$('letter').textContent='';$('word').textContent='';$('rack').replaceChildren();$('roles').replaceChildren();$('progress').textContent='';$('team-name').textContent='';$('team-mark').hidden=true;$('results').replaceChildren();$('summary-team').replaceChildren();$('summary-roles').replaceChildren();$('winner').textContent='';$('wait-detail').textContent='';$('title').textContent=message;phase('waiting');}
function status(message){$('status').textContent=message;$('screen-spectator').classList.toggle('connected',message==='Connected · live');}
function disconnect(){generation++;clearTimeout(retry);clearInterval(watchdog);try{conn?.close();peer?.destroy();}catch{}conn=null;peer=null;approved=false;clearView('Disconnected');}
let rendered='';
function render(d){
    if(d.type!=='state')return; approved=true;lastSeen=Date.now();status('Connected · live');
    const encoded=JSON.stringify(d);if(encoded===rendered && $('screen-spectator').dataset.phase===d.phase)return;rendered=encoded;
    const phases={home:'Waiting for the game to begin',setup:'Waiting for the game to begin',draw:'Selecting the next team…',roll:'Waiting for the clue giver…',ready:'Waiting for the round to start…',playing:d.team};
    $('title').textContent=phases[d.phase]||'Waiting for the game';
    $('wait-detail').textContent=d.phase==='roll'?'Player roles are being selected.':d.phase==='ready'?'The clue giver is ready.':d.phase==='draw'?'The host is drawing the team order.':'';
    $('progress').textContent=d.team?`TEAM ${d.turn} OF ${d.total}`:'';$('team-name').textContent=d.team||'';
    const team={name:d.team,number:d.identity?.number??d.teamNumber??d.turn,icon:d.identity?.icon??d.teamIcon??'',color:d.identity?.color||d.teamColor||'#0f766e'};const badge=$('team-mark');badge.replaceChildren();const m=mark(team);badge.append(...m.childNodes);badge.style.setProperty("--spectator-team-color",m.style.getPropertyValue("--spectator-team-color"));badge.hidden=!d.team;
    roles($('roles'),d.giver,d.guesser);
    const playing=d.phase==='playing';$('active').hidden=!playing;$('waiting').hidden=playing;$('hud-stats').hidden=!playing;$('timer-track').hidden=!playing;$('rack-panel').hidden=!playing;$('timer-fill').style.width=`${Math.max(0,Math.min(100,(d.time||0)/(d.duration||60)*100))}%`;$('timer-fill').classList.toggle('urgent',playing&&d.time<=10);$('phase-icon').className='fa-solid '+(d.phase==='roll'?'fa-dice':d.phase==='draw'?'fa-users':d.phase==='ready'?'fa-circle-check':'fa-hourglass-half');$('letter').textContent=playing?d.letter:'';$('word').textContent=playing?d.word:'';
    $('time').textContent=`${d.time??0}`;$('score').textContent=`${d.score??0}/10`;
    $('rack').replaceChildren();if(playing)for(const item of d.rack||[]){const tile=node('span','tile '+(['solved','foul','passed'].includes(item.status)?item.status:'')+(item.current?' current':''),item.letter);$('rack').append(tile);}
    if(d.phase==='turnSummary'){
        const score=d.score??0;const [title,symbol,tone]=score===10?['PERFECT 10/10 SWEEP!','crown','gold']:score>=7?['Awesome Teamwork!','fire','orange']:score>=4?['Solid Round!','hands-clapping','teal']:["Time’s Up!",'hourglass-end','slate'];
        $('summary-icon').className='award '+tone;$('summary-icon').replaceChildren(icon(symbol));$('summary-title').textContent=title;$('summary-team').replaceChildren(mark(team),node('span','',`${d.team} Finished!`));$('summary-score').textContent=`Score: ${score} / 10`;$('summary-time').textContent=`Time Used: ${((d.elapsedMs||0)/1000).toFixed(1)}s`;roles($('summary-roles'),d.giver,d.guesser);
    }
    $('results').replaceChildren();if(d.phase==='leaderboard'){
        const ranked=d.results||[], winner=ranked[0], second=ranked[1];$('winner').textContent=winner?(ranked.length===1?`${winner.name} — Final Score`:`${winner.name} Wins!`):'Final results';$('tiebreaker').textContent=second&&winner.score===second.score&&winner.elapsedMs<second.elapsedMs?`Tie-breaker! Tied at ${winner.score}/10 — ${winner.name} won with a faster time!`:ranked.length===1?'Round complete • Try to beat your score next time!':'Ranked by highest score • Fastest time breaks ties';
        ranked.forEach((team,i)=>{const li=node('li','rank-card rank-'+i),rank=node('span','rank-badge');if(i<3)rank.append(icon(i===0?'trophy':'medal'));else rank.textContent='#'+(i+1);const info=node('div','rank-info'),name=node('div','rank-name'),role=node('div','roles');name.append(mark(team),node('span','',team.name));roles(role,team.giver,team.guesser);info.append(name,role);const stats=node('div','rank-stats'),score=node('strong','',`${team.score}/10`),time=node('span','rank-time');time.append(icon('stopwatch'),document.createTextNode(` ${(team.elapsedMs/1000).toFixed(1)}s`));stats.append(score,time);li.append(rank,info,stats);$('results').append(li);});
    }
    phase(d.phase);
}
function connect(){
    disconnect();const token=generation; $('join').hidden=true;$('view').hidden=false;clearView('Connecting…');status('Connecting');
    if(typeof Peer!=='function'){clearView('Connection library unavailable. Refresh and retry.');return;}
    const again=()=>{if(token!==generation)return;clearView('Connection lost. Reconnecting…');status('Disconnected');clearTimeout(retry);retry=setTimeout(connect,3000);};
    try{peer=new Peer();}catch{again();return;}peer.on('open',()=>{if(token!==generation)return;conn=peer.connect(pairing.room,{reliable:true,serialization:'json',metadata:{secret:pairing.secret}});conn.on('open',()=>{if(token!==generation)return;clearView('Waiting for host approval…');status('Awaiting approval');});conn.on('data',d=>{if(token!==generation||!d||typeof d!=='object')return;if(d.type==='denied'){disconnect();clearView('Host declined access.');status('Declined');return;}if(d.type==='heartbeat'){lastSeen=Date.now();return;}render(d);});conn.on('close',again);conn.on('error',again);});peer.on('error',again);peer.on('disconnected',()=>{if(token===generation&&!conn?.open)again();});
    lastSeen=Date.now();watchdog=setInterval(()=>{if(token===generation && approved && Date.now()-lastSeen>12000)again();},2000);
}
function parse(value){try{const url=new URL(value,location.href),params=new URLSearchParams(url.hash.slice(1));const room=params.get('room'),secret=params.get('secret');if(/^password-[a-f0-9]{32}$/.test(room)&&/^[a-f0-9]{32}$/.test(secret))return {room,secret};}catch{}return null;}
$('join-form').addEventListener('submit',e=>{e.preventDefault();pairing=parse($('pair').value);if(pairing){applyFullscreenPreference();connect();}else status('Invalid pairing link');});window.addEventListener('pagehide',disconnect);
function openSpectator(){showScreen('spectator');$('join').hidden=false;$('view').hidden=true;status('Not connected');}
$('home-spectator-btn').addEventListener('click',()=>{applyFullscreenPreference();openSpectator();});
$('spectator-home-btn').addEventListener('click',()=>{disconnect();pairing=null;$('pair').value='';showScreen('home');});
// A direct pairing link has no user gesture. Restore fullscreen on the first interaction.
document.addEventListener('click',e=>{if(document.body.dataset.screen==='spectator'&&!e.target.closest('#spectator-home-btn')&&!document.getElementById('fullscreen-prompt').open)applyFullscreenPreference();},true);
if(new URLSearchParams(location.hash.slice(1)).get('spectator')==='1')openSpectator();
pairing=parse(location.href);if(pairing){history.replaceState(null,'',location.pathname+location.search);openSpectator();connect();}

