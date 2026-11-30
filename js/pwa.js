import { state } from './state.js';
import { safeToUpdate } from './experience-policy.js';
import { toast } from './toast.js';
const $=id=>document.getElementById(id);
let installPrompt, registration, waiting, dismissed=false, applying=false, timeout;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function syncInstall(){const installed=standalone();$('install-app').hidden=installed;$('install-app').textContent=installPrompt?'Install':'How to install';$('install-status').textContent=installed?'Already installed.':installPrompt?'Ready to install on this device.':'Use your browser menu to install or add to Home Screen.';}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;syncInstall();});
window.addEventListener('appinstalled',()=>{installPrompt=null;syncInstall();toast('Application installed','PASSWORD is ready to launch.','success');});
$('install-app').addEventListener('click',async()=>{if(!installPrompt){toast('Install PASSWORD','Use Install app in your browser menu, or Share → Add to Home Screen on iPhone.');return;}try{const prompt=installPrompt;installPrompt=null;await prompt.prompt();await prompt.userChoice;}catch{toast('Installation unavailable','Use your browser menu.','warning');}syncInstall();});syncInstall();
const safe=()=>safeToUpdate(document.body.dataset.screen,state.isPlaying);
function syncUpdate(){const available=!!waiting;$('update-banner').hidden=!available||dismissed;$('update-now').disabled=!available||!safe()||applying;$('update-note').textContent=applying?'Preparing update…':safe()?'Save your work in other tabs before updating.':'Return home after the match to update safely.';if(available)$('update-status').textContent='New version ready to install.';}
function found(worker){if(!worker||!navigator.serviceWorker.controller||waiting===worker)return;waiting=worker;dismissed=false;syncUpdate();toast('New update available',safe()?'Open Settings → Application to update.':'Update after finishing the game.');}
function release(){applying=false;clearTimeout(timeout);$('home-play-btn').disabled=false;$('home-spectator-btn').disabled=false;syncUpdate();}
$('update-later').onclick=()=>{dismissed=true;syncUpdate();};
$('check-update').onclick=async()=>{if(!registration){toast('Updates unavailable','Open the deployed or production preview application.','warning');return;}dismissed=false;try{await registration.update();found(registration.waiting);syncUpdate();if(!waiting){$('update-status').textContent='No ready update yet.';toast('Update checked','No ready update was found.');}}catch{toast('Update check failed','Check your internet connection.','warning');}};
$('update-now').onclick=()=>{if(!waiting||!safe()||applying)return;applying=true;$('home-play-btn').disabled=true;$('home-spectator-btn').disabled=true;syncUpdate();waiting.postMessage({type:'PASSWORD_ACTIVATE'});timeout=setTimeout(()=>{release();toast('Update deferred','Close other PASSWORD tabs and try again.','warning');},12000);};
let lastCheck=0;
function checkWhenHome(){syncUpdate();if(registration&&safe()&&navigator.onLine&&Date.now()-lastCheck>60000){lastCheck=Date.now();registration.update().then(()=>found(registration.waiting)).catch(()=>{});}}
new MutationObserver(checkWhenHome).observe(document.body,{attributes:true,attributeFilter:['data-screen']});
window.addEventListener('online',checkWhenHome);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkWhenHome();});
if(import.meta.env?.PROD&&'serviceWorker' in navigator){
 navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type==='PASSWORD_UPDATE_BLOCKED'&&applying){release();toast('Update deferred','Close other PASSWORD windows, then try again.','warning');}});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(applying&&safe()){clearTimeout(timeout);location.reload();}else if(applying)release();});
 window.addEventListener('load',async()=>{try{registration=await navigator.serviceWorker.register('/sw.js');found(registration.waiting);registration.addEventListener('updatefound',()=>{const worker=registration.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed')found(registration.waiting||worker);});});$('update-status').textContent=waiting?'New version ready to install.':'Offline support registered.';}catch{$('update-status').textContent='Offline support unavailable.';}});
}
