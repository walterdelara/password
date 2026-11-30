import { Peer } from "peerjs";
// Optional host-only WebRTC connection. No persistent gameplay data.
import { state } from './state.js';
const $ = id => document.getElementById(id);
let peer, timer, lastHeartbeat=0, last='', generation=0, room='', secret='', pending=null;
const connections=new Set(), queue=new Set();
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
const status=text=>{$('spectator-status').textContent=text;};
const updateStatus=()=>status(connections.size?`${connections.size} spectator${connections.size===1?'':'s'} connected`:'Waiting for spectator…');
function identity(t) { return t ? {name:t.name,number:t.number,icon:t.icon||"",color:t.color||"#0f766e",giver:t.giver,guesser:t.guesser} : null; }
function snapshot() {
    const screen = document.body.dataset.screen;
    const team = state.teams[state.activeTeamIndex];
    const playing = screen === 'game' && state.isPlaying;
    const ready = screen === 'roll' && !state.isRolling && !$('ready-action-area').classList.contains('hidden');
    const item = playing ? state.deck[state.currentIndex] : null;
    const result = {type:'state', phase: playing ? 'playing' : screen === 'game' ? 'turnSummary' : ready ? 'ready' : screen,
        team: ['roll','game','turnSummary'].includes(screen) ? team?.name : '',
        turn: state.activeTeamIndex+1, total:state.teams.length,
        identity: ['roll','game','turnSummary'].includes(screen) ? identity(team) : null,
        teamIcon:team?.icon||"", teamColor:team?.color||"#0f766e", teamNumber:team?.number,
        elapsedMs: screen==='turnSummary' ? team?.elapsedMs : null,
        giver: playing || ready || screen==='turnSummary' ? team?.giver : '',
        guesser: playing || ready || screen==='turnSummary' ? team?.guesser : '',
        letter:item?.letter || '', word:item?.word || '', time:playing ? state.timeLeft : null, duration:state.duration,
        score:playing ? state.deck.filter(d=>d.status==='solved').length : screen==='turnSummary' ? team?.score : null,
        rack:playing ? state.deck.map((d,i)=>({letter:d.letter,status:d.status,current:i===state.currentIndex})) : []};
    if(screen==='leaderboard') result.results=[...state.teams].sort((a,b)=>b.score-a.score||a.elapsedMs-b.elapsedMs).map(t=>({...identity(t),score:t.score,elapsedMs:t.elapsedMs}));
    return result;
}
function publish(force=false){
 const data=snapshot(), encoded=JSON.stringify(data);
 if(!force && encoded===last && Date.now()-lastHeartbeat<3000)return;
 for(const conn of connections)if(conn.open)try{conn.send(data);}catch{}
 last=encoded;lastHeartbeat=Date.now();
}
function closeDialog(id){if($(id).open)$(id).close();}
function accept(conn){if(!conn?.open)return;queue.delete(conn);connections.add(conn);try{conn.send(snapshot());}catch{conn.close();}updateStatus();}
function nextRequest(){
 if(pending)return;
 for(const conn of queue){if(!conn.open)continue;if($('spectator-auto').checked){accept(conn);continue;}pending=conn;$('approval-auto').checked=false; $('spectator-approval').showModal();break;}
}
function decide(allow){const conn=pending;if(!conn)return;pending=null;queue.delete(conn);closeDialog('spectator-approval');if(allow){if($('approval-auto').checked)$('spectator-auto').checked=true;accept(conn);}else{try{conn.send({type:'denied'});}catch{}setTimeout(()=>conn.close(),150);}nextRequest();updateStatus();}
function stop(){generation++;clearInterval(timer);const old=peer;peer=null;pending=null;closeDialog('spectator-approval');closeDialog('spectator-pairing');const all=[...connections,...queue];connections.clear();queue.clear();for(const c of all)try{c.close();}catch{}try{old?.destroy();}catch{}last='';room='';secret='';$('spectator-link').value='';$('spectator-manage').hidden=true;$('spectator-toggle').checked=false;$('spectator-auto').checked=false;status('Spectator mode off');}
function start(){stop();$('spectator-toggle').checked=true;$('spectator-manage').hidden=false;$('spectator-pairing').showModal();const token=++generation;status('Creating private pairing link…');
 if(typeof Peer!=='function'){status('Connection library unavailable. Refresh and retry.');return;}
 room='password-'+random();secret=random();try{peer=new Peer(room);}catch{status('Unable to connect. Toggle off and retry.');return;}
 peer.on('open',()=>{if(token!==generation)return;const url=new URL('index.html',location.href);url.hash=new URLSearchParams({spectator:"1",room,secret});$('spectator-link').value=url.href;updateStatus();});
 peer.on('connection',conn=>{
  if(token!==generation||conn.metadata?.secret!==secret||connections.size+queue.size>=8){conn.on('open',()=>{try{conn.send({type:'denied'});}catch{}setTimeout(()=>conn.close(),150);});return;}
  queue.add(conn);
  setTimeout(()=>{if(queue.has(conn)){queue.delete(conn);if(pending===conn){pending=null;closeDialog('spectator-approval');}try{conn.send({type:'denied'});}catch{}conn.close();nextRequest();}},60000);
  conn.on('open',()=>{if(token!==generation||!queue.has(conn))return;nextRequest();});
  conn.on('close',()=>{if(token!==generation)return;queue.delete(conn);connections.delete(conn);if(pending===conn){pending=null;closeDialog('spectator-approval');}nextRequest();updateStatus();});
  conn.on('error',()=>conn.close());
 });
 peer.on('disconnected',()=>{if(token!==generation)return;setTimeout(()=>{if(token===generation&&peer?.disconnected&&!peer.destroyed)try{peer.reconnect();}catch{}},1500);});
 peer.on('error',()=>{if(token===generation&&!connections.size)status('Connection unavailable. Toggle off and retry.');});
 timer=setInterval(()=>publish(),100);
}
$('spectator-toggle').addEventListener('change',e=>e.target.checked?start():stop());
$('spectator-manage').addEventListener('click',()=>$('spectator-pairing').showModal());
$('pair-close').addEventListener('click',()=>closeDialog('spectator-pairing'));
$('spectator-allow').addEventListener('click',()=>decide(true));$('spectator-deny').addEventListener('click',()=>decide(false));
$('spectator-approval').addEventListener('cancel',e=>{e.preventDefault();decide(false);});
$('spectator-auto').addEventListener('change',()=>nextRequest());
$('spectator-copy').addEventListener('click',async()=>{const input=$('spectator-link');if(!input.value)return;try{await navigator.clipboard.writeText(input.value);$('spectator-copy').textContent='Copied!';setTimeout(()=>$('spectator-copy').textContent='Copy link',1500);}catch{input.select();status('Select and copy the pairing link manually.');}});
window.addEventListener('pagehide',stop);
new MutationObserver(()=>{if(document.body.dataset.screen==='home'&&peer)stop();else publish();}).observe(document.body,{attributes:true,attributeFilter:['data-screen']});
