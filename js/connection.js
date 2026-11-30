import { validClientMessage, consumeBudget } from './security-policy.js';
import { toast } from "./toast.js";
import { admissionAllowed, validCommand, nextController, activeController } from "./referee-policy.js";
import { applyRoundAction, setRoundPause, refreshRoundControls } from "./round.js";
import { loadPeer } from './optional-libraries.js';
import { state } from './state.js';
import { standings,totalRounds } from './match.js';
import { randomId, makeLink, authorize, forMode, quality } from './spectator-protocol.js';
import { renderQR } from './pairing-qr.js';
const $ = id => document.getElementById(id);
let peer, timer, lastHeartbeat=0, last='', generation=0, room='', secrets={}, pending=null, invitation='referee', serial=0, ready=false;
const connections=new Map(), queue=new Map(), blocked=new Set(), approved=new Map();
const admissionBudget={start:0,count:0};
let controllerId=null, starting=false, reconnectTimer, publishQueued=false;
function schedulePublish(){if(publishQueued||!connections.size)return;publishQueued=true;queueMicrotask(()=>{publishQueued=false;publish();});}
document.addEventListener('password:statechange',schedulePublish);
function announceRestore(){toast("Control restored", "Gameplay control returned to the clue giver.", "success");}
function syncAuthority(){
 const previousMode=state.scoringMode;
 controllerId=activeController(controllerId,connections);
 state.controllerReady=controllerId!==null;
 state.scoringMode=state.controllerReady?'control':'standard';
 if(previousMode!==state.scoringMode){state.revision++;if(previousMode==='control')announceRestore();}
 setRoundPause('Waiting for controlling referee',false);
 $('scoring-mode-note').textContent=state.controllerReady?'Referee controls Correct and Foul.':'Clue giver controls scoring. Referees monitor by default.';
 $('restore-player-control').hidden=true;
 refreshRoundControls();
}
function payload(data,info){return {...forMode(data,info.mode),scoringMode:state.scoringMode,paused:state.pauseReasons.size>0, pauseReason:[...state.pauseReasons].join(' · '),canControl:info.mode==='referee'&&state.scoringMode==='control'&&info.clientId===controllerId,revision:state.revision};}
function setController(id){const previous=controllerId;controllerId=id;state.scoringMode=id===null?'standard':'control';state.revision++;syncAuthority();renderDevices();publish(true);if(previous!==controllerId){if(controllerId)toast('Referee control enabled','The selected referee controls scoring.','success');else if(previous)announceRestore();}}
function updateAdmission(){ $('spectator-auto').setAttribute('aria-describedby','admission-note');$('admission-note').textContent=$('spectator-lock').checked?'New connections locked. Approved devices may reconnect.':$('spectator-auto').checked?'Valid invitations join automatically.':'New devices require host approval.'; }
function setAuto(){ $('spectator-lock').checked=false; $('spectator-auto').checked=true;updateAdmission(); }
function lockAdmission(){
 if($('spectator-lock').checked){$('spectator-auto').checked=false;for(const [c,i] of queue)if(approved.get(i.clientId)!==i.mode){clearTimeout(i.expires);queue.delete(c);reject(c,'locked');if(pending===c){pending=null;closeDialog('spectator-approval');}}}
 updateAdmission();nextRequest();updateStatus();
}
const status=text=>{$('spectator-status').textContent=text;};
function updateStatus(){syncAuthority();if(ready)status(connections.size?`${connections.size} of 8 spectators connected`:'Waiting for spectator…');for(const b of document.querySelectorAll('[data-spectator-manage]')){b.hidden=!peer;b.querySelector('.spec-count').textContent=connections.size;}renderDevices();}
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
        matchRound:state.matchRound, totalRounds:totalRounds(state),
        identity: ['roll','game','turnSummary'].includes(screen) ? identity(team) : null,
        teamIcon:team?.icon||"", teamColor:team?.color||"#0f766e", teamNumber:team?.number,
        elapsedMs: screen==='turnSummary' ? team?.elapsedMs : null,
        giver: playing || ready || screen==='turnSummary' ? team?.giver : '',
        guesser: playing || ready || screen==='turnSummary' ? team?.guesser : '',
        letter:item?.letter || '', word:item?.word || '', time:playing ? state.timeLeft : null, duration:state.duration,
        score:playing ? state.deck.filter(d=>d.status==='solved').length : screen==='turnSummary' ? team?.score : null,
        rack:playing ? state.deck.map((d,i)=>({letter:d.letter,status:d.status,current:i===state.currentIndex})) : []};
    if(screen==='leaderboard') result.results=standings(state);
    return result;
}

function send(conn,data){if(conn.open)try{conn.send(data);}catch{conn.close();}}
function publish(force=false){
 if(!connections.size)return;
 const data=snapshot(),encoded=JSON.stringify([data,state.scoringMode,state.revision,[...state.pauseReasons],controllerId]);
 if(!force&&encoded===last&&Date.now()-lastHeartbeat<3000)return;
 for(const [conn,info] of connections)send(conn,payload(data,info));
 last=encoded;lastHeartbeat=Date.now();
}
function closeDialog(id){if($(id).open)$(id).close();}
function showPairing(){if(!$('spectator-pairing').open){if(state.isPlaying)setRoundPause('Spectator management',true);$('spectator-pairing').showModal();}renderDevices();publish(true);}
function updateLink(){
 $('invite-referee').setAttribute('aria-pressed',String(invitation==='referee'));
 $('invite-audience').setAttribute('aria-pressed',String(invitation==='audience'));
 $('invite-note').textContent=invitation==='referee'?'Referee invitations reveal the active secret word. Share only with trusted referees.':'Audience invitations show letters, timer and scores, but never the secret word.';
 const input=$('spectator-link'),canvas=$('spectator-qr');canvas.hidden=true;input.value='';$('spectator-copy').disabled=!ready;$('spectator-rotate').disabled=!ready;
 if(!ready){$('spectator-qr-note').textContent='Generating invitation…';return;}
 input.value=makeLink(location.href,room,secrets[invitation],invitation);
 try{renderQR(canvas,input.value);canvas.hidden=false;$('spectator-qr-note').textContent='Scan with your camera to join as '+invitation+'.';}catch{$('spectator-qr-note').textContent='QR unavailable. Copy the invitation link instead.';}
}
function renderDevices(){
 const list=$('spectator-devices'),scroll=list.scrollTop;list.replaceChildren();
 if(!connections.size){const li=document.createElement('li');li.className='spec-empty';li.textContent='No spectators connected.';list.append(li);return;}
 for(const [conn,info] of connections){
  const li=document.createElement('li'),body=document.createElement('div'),name=document.createElement('strong'),detail=document.createElement('small'),remove=document.createElement('button');
  name.textContent=`Device ${info.number} · ${info.mode==='referee'?'Referee':'Audience'}`;detail.id=`spec-device-quality-${info.number}`;detail.textContent=quality(info.rtt)+(Number.isFinite(info.rtt)?` · ${Math.round(info.rtt)} ms RTT`:'');body.append(name,detail);
  if(info.mode==='referee'){
   const label=document.createElement('label'),toggle=document.createElement('input'),caption=document.createElement('span');
   label.className='spectator-toggle-row spec-grant';toggle.type='checkbox';toggle.setAttribute('role','switch');toggle.checked=controllerId===info.clientId;toggle.setAttribute('aria-label',`Allow gameplay control for device ${info.number}`);caption.textContent='Allow gameplay control';label.append(caption,toggle);body.append(label);
   toggle.onchange=()=>{if(!connections.has(conn)||!conn.open)return;setController(nextController(controllerId,info,toggle.checked));};
   const tag=document.createElement('small');tag.textContent=toggle.checked?'Controlling referee':'Monitoring referee';body.append(tag);
  }else{const tag=document.createElement('small');tag.textContent='Read-only audience';body.append(tag);}
  remove.type='button';remove.className='spec-remove';remove.textContent='Remove';remove.setAttribute('aria-label',`Remove device ${info.number}`);remove.onclick=()=>removeDevice(conn,info);li.append(body,remove);list.append(li);
 }
 list.scrollTop=scroll;
}
function reject(conn,reason='denied'){clearTimeout(queue.get(conn)?.expires);send(conn,{type:reason});setTimeout(()=>{try{conn.close();}catch{}},200);}
function removeDevice(conn,info){blocked.add(info.clientId);approved.delete(info.clientId);if(controllerId===info.clientId){controllerId=null;state.revision++;}connections.delete(conn);reject(conn,'removed');updateStatus();publish(true);}
function accept(conn){const info=queue.get(conn);if(!conn?.open||!info)return;queue.delete(conn);clearTimeout(info.expires);info.lastSeen=Date.now();approved.set(info.clientId,info.mode);connections.set(conn,info);toast(info.mode==='referee'?'Referee connected':'Audience connected',`Device ${info.number} joined.`,'success');updateStatus();publish(true);}
function nextRequest(){
 if(pending)return;
 for(const [conn,info] of queue){if(!conn.open)continue;if(approved.get(info.clientId)===info.mode||$('spectator-auto').checked){accept(conn);continue;}if($('spectator-lock').checked){clearTimeout(info.expires);queue.delete(conn);reject(conn,'locked');continue;}pending=conn;if(state.isPlaying)setRoundPause('Spectator approval',true);$('approval-auto').checked=false;$('approval-description').textContent=`Device ${info.number} requests ${info.mode==='referee'?'referee access (can see secret passwords)':'audience access (no secret passwords)'}. Allow this device?`;$('spectator-approval').showModal();break;}
}
function decide(allow){const conn=pending;if(!conn)return;pending=null;closeDialog('spectator-approval');if(allow){if($('approval-auto').checked)setAuto();accept(conn);}else{clearTimeout(queue.get(conn)?.expires);queue.delete(conn);reject(conn);}nextRequest();updateStatus();}
function rotate(){if(!ready)return;const all=[...connections.keys(),...queue.keys()];connections.clear();for(const info of queue.values())clearTimeout(info.expires);queue.clear();pending=null;closeDialog('spectator-approval');blocked.clear();approved.clear();controllerId=null;state.revision++;secrets={referee:randomId(),audience:randomId()};for(const c of all)reject(c,'removed');updateLink();updateStatus();}
function stop(){generation++;starting=false;clearInterval(timer);clearTimeout(reconnectTimer);const old=peer;peer=null;ready=false;pending=null;closeDialog('spectator-approval');closeDialog('spectator-pairing');const all=[...connections.keys(),...queue.keys()];connections.clear();for(const info of queue.values())clearTimeout(info.expires);queue.clear();blocked.clear();approved.clear();controllerId=null;state.scoringMode='standard';state.revision++;for(const c of all)try{c.close();}catch{}try{old?.destroy();}catch{}last='';room='';secrets={};serial=0;invitation='referee';$('spectator-manage').hidden=true;$('spectator-toggle').checked=false;$('spectator-auto').checked=false;$('spectator-lock').checked=false;updateAdmission();setRoundPause('Spectator management',false);setRoundPause('Spectator approval',false);updateLink();updateStatus();status('Spectator mode off');}
async function start(){
 stop();$('spectator-toggle').checked=true;$('spectator-manage').hidden=false;showPairing();const token=++generation;status('Creating private pairing links…');
 starting=true;
 let Peer;try{({Peer}=await loadPeer());}catch{if(token===generation){starting=false;status('Connection library unavailable. Toggle off and retry.');toast('Connection unavailable','Check your internet connection.','warning');}return;}
 if(token!==generation)return;starting=false;
 admissionBudget.start=0;admissionBudget.count=0;room='password-'+randomId();secrets={referee:randomId(),audience:randomId()};try{peer=new Peer(room);}catch{status('Unable to connect. Toggle off and retry.');return;}updateStatus();
 peer.on('open',()=>{if(token!==generation)return;ready=true;updateLink();updateStatus();});
 peer.on('connection',conn=>{
  const mode=authorize(conn.metadata,secrets,blocked);
  if(token!==generation||!consumeBudget(admissionBudget,Date.now(),40,10000)||!mode||connections.size+queue.size>=8||[...queue.values()].some(i=>i.clientId===conn.metadata.clientId)){conn.on('open',()=>reject(conn));return;}
  if(!admissionAllowed($('spectator-lock').checked,approved,conn.metadata.clientId)||($('spectator-lock').checked&&approved.get(conn.metadata.clientId)!==mode)){conn.on('open',()=>reject(conn,'locked'));return;}
  // Replace stale transport for the same in-memory client; preserve prior role-specific approval.
  for(const [old,info] of connections)if(info.clientId===conn.metadata.clientId){connections.delete(old);old.close();updateStatus();}
  const info={mode,clientId:conn.metadata.clientId,number:++serial,rtt:null,budget:{start:0,count:0}};queue.set(conn,info);
  const expires=setTimeout(()=>{if(queue.has(conn)){queue.delete(conn);if(pending===conn){pending=null;closeDialog('spectator-approval');}reject(conn);nextRequest();updateStatus();}},60000);
  info.expires=expires;
  conn.on('open',()=>{if(token!==generation||!queue.has(conn))return;nextRequest();});
  conn.on('data',d=>{if(token!==generation||!connections.has(conn)||!consumeBudget(info.budget,Date.now())||!validClientMessage(d))return;
    info.lastSeen=Date.now();
    if(d.type==='action'){if(info.mode==='referee'&&info.clientId===controllerId&&validCommand(d,state.revision)){applyRoundAction(d.action,'referee',true);publish(true);}return;}
    if(d.type==='ping'&&Number.isInteger(d.id)&&d.id>=0)send(conn,{type:'pong',id:d.id});
    if(d.type==='quality'&&typeof d.rtt==='number'&&Number.isFinite(d.rtt)&&d.rtt>=0&&d.rtt<=60000){info.rtt=d.rtt;const detail=$(`spec-device-quality-${info.number}`);if(detail)detail.textContent=`${quality(info.rtt)} · ${Math.round(info.rtt)} ms RTT`;}
  });
  conn.on('close',()=>{clearTimeout(expires);if(token!==generation)return;queue.delete(conn);connections.delete(conn);if(pending===conn){pending=null;closeDialog('spectator-approval');}updateStatus();nextRequest();publish(true);});
  conn.on('error',()=>conn.close());
 });
 peer.on('disconnected',()=>{if(token!==generation)return;ready=false;updateLink();status('Signaling disconnected. Reconnecting…');clearTimeout(reconnectTimer);reconnectTimer=setTimeout(()=>{if(token===generation&&peer?.disconnected&&!peer.destroyed)try{peer.reconnect();}catch{}},1500);});
 peer.on('error',()=>{if(token===generation&&!connections.size){status('Connection unavailable. Toggle off and retry.');toast('Connection unavailable','Check your internet connection.','warning');}});
 timer=setInterval(()=>{let changed=false;for(const [c,i] of connections)if(!c.open||Date.now()-i.lastSeen>15000){connections.delete(c);c.close();changed=true;}if(changed)updateStatus();publish(changed);},500);
}
$('spectator-toggle').addEventListener('change',e=>e.target.checked?start():stop());
$('spectator-manage').addEventListener('click',showPairing);
for(const b of document.querySelectorAll('[data-spectator-manage]'))b.addEventListener('click',showPairing);
$('pair-close').addEventListener('click',()=>closeDialog('spectator-pairing'));
$('invite-referee').addEventListener('click',()=>{invitation='referee';updateLink();});$('invite-audience').addEventListener('click',()=>{invitation='audience';updateLink();});
$('spectator-rotate').addEventListener('click',()=>{if(confirm('Disconnect all spectators and invalidate both invitation links?'))rotate();});
$('spectator-allow').addEventListener('click',()=>decide(true));$('spectator-deny').addEventListener('click',()=>decide(false));
$('spectator-approval').addEventListener('cancel',e=>{e.preventDefault();decide(false);});
$('spectator-auto').addEventListener('change',()=>{if($('spectator-auto').checked)setAuto();else updateAdmission();if(pending&&$('spectator-auto').checked)decide(true);else nextRequest();});
$('spectator-lock').addEventListener('change',lockAdmission);
$('restore-player-control').addEventListener('click',()=>setController(null));
$('spectator-pairing').addEventListener('close',()=>{if(!$('spectator-pairing').open)setRoundPause('Spectator management',false);publish(true);});
$('spectator-approval').addEventListener('close',()=>{if(!$('spectator-approval').open)setRoundPause('Spectator approval',false);publish(true);});
$('spectator-copy').addEventListener('click',async()=>{const input=$('spectator-link');if(!input.value)return;try{await navigator.clipboard.writeText(input.value);toast('Invitation copied','The pairing link is ready to share.','success');$('spectator-copy').textContent='Copied!';setTimeout(()=>$('spectator-copy').textContent='Copy link',1500);}catch{input.select();toast('Copy unavailable','Select and copy the pairing link manually.','warning');status('Select and copy the pairing link manually.');}});
window.addEventListener('pagehide',stop);
new MutationObserver(()=>{if(document.body.dataset.screen==='home'&&(peer||starting))stop();else publish();}).observe(document.body,{attributes:true,attributeFilter:['data-screen']});
