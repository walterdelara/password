import {state} from './state.js';
import {connectClient,makeRoom} from './realtime.js';
import {makeSnapshot} from './spectator-state.js';
const $ = id=>document.getElementById(id);
const toggle=$('spectator-toggle'), panel=$('spectator-room'), status=$('spectator-status'), link=$('spectator-link');
let client, channel, heartbeat, connected=false, generation=0, sending=false, dirty=false;
let seq=0;
function snapshot(){return makeSnapshot(state,document.body.dataset.screen||'home',!$('ready-action-area').classList.contains('hidden')&&!state.isRolling);}
async function publish(){
    if (!connected || !channel) return;
    if (sending) {dirty=true;return;}
    const current=channel; sending=true; dirty=false;
    try {const result=await current.send({type:'broadcast',event:'state',payload:{...snapshot(),seq:++seq}}); if(result!=='ok'&&channel===current) status.textContent='Sync interrupted; retrying…';}
    catch {if(channel===current) status.textContent='Sync interrupted; retrying…';}
    finally {if(channel===current){sending=false;if(dirty)void publish();}}
}
function presence(){if(!channel||!connected)return;const count=Object.values(channel.presenceState()).flat().filter(p=>p.role==='viewer').length;status.textContent=count?`${count} spectator${count===1?'':'s'} connected`:'Room ready · waiting for spectator';}
async function stop(){
    generation++; connected=false; clearInterval(heartbeat); sending=false;dirty=false;
    const old=channel, owner=client;channel=null;link.value='';$('spectator-copy').disabled=true;
    if(old&&owner) {try{await owner.removeChannel(old);}catch{}}
}
async function start(){
    await stop(); if(!toggle.checked)return;
    const run=generation;panel.hidden=false;status.textContent='Connecting…';
    try{
        const result=await connectClient('host');if(run!==generation||!toggle.checked)return;
        client=result.client;const room=makeRoom(result.uid);seq=0;
        const url=new URL('spectator.html',location.href);url.hash=room;
        const current=client.channel(room,{config:{private:true,broadcast:{ack:true},presence:{key:result.uid}}});channel=current;
        current.on('presence',{event:'sync'},()=>{if(channel===current){presence();void publish();}});
        current.subscribe(s=>{if(channel!==current)return;connected=s==='SUBSCRIBED';clearInterval(heartbeat);
            if(connected){link.value=url.href;$('spectator-copy').disabled=false;presence();void publish();heartbeat=setInterval(()=>{presence();void publish();},2000);}
            else {status.textContent='Connection unavailable; game can continue. Reconnecting if possible…';}
        });
    }catch(e){if(run===generation){status.textContent=e.message||'Connection failed.';}}
}
toggle.addEventListener('change',()=>{panel.hidden=!toggle.checked;if(toggle.checked)void start();else void stop();});
$('spectator-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(link.value);$('spectator-copy').textContent='Copied!';setTimeout(()=>$('spectator-copy').textContent='Copy invite',1500);}catch{link.focus();link.select();}});
window.addEventListener('password-state',()=>{if(document.body.dataset.screen==='home'&&toggle.checked){toggle.checked=false;panel.hidden=true;void stop();}else void publish();});
