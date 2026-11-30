const button=document.getElementById('fullscreen'), prompt=document.getElementById('fullscreen-prompt'), message=document.getElementById('fullscreen-message');
const key='password-game-fullscreen-preference';let preference;try{preference=localStorage.getItem(key);}catch{}
const root=document.documentElement;
const current=()=>document.fullscreenElement||document.webkitFullscreenElement;
const request=root.requestFullscreen||root.webkitRequestFullscreen;
function remember(value){preference=value;try{localStorage.setItem(key,value);}catch{}}
function sync(){const active=!!current();button.querySelector('i').className='fa-solid '+(active?'fa-compress':'fa-expand');button.querySelector('span').textContent=active?'Exit fullscreen':'Fullscreen';button.setAttribute('aria-label',active?'Exit fullscreen':'Enter fullscreen');button.title=button.getAttribute('aria-label');button.setAttribute('aria-pressed',String(active));}
let toast;function notify(text){message.textContent=text;message.hidden=false;clearTimeout(toast);toast=setTimeout(()=>message.hidden=true,5000);}
async function enter(){try{if(!request)throw Error();if(!current())await request.call(root);sync();}catch{notify('Fullscreen is unavailable in this browser. You can still watch normally.');}}
let attempted=false;
button.addEventListener('click',async()=>{attempted=true;if(current()){try{await (document.exitFullscreen||document.webkitExitFullscreen).call(document);remember('normal');}catch{notify('Unable to exit fullscreen.');}}else{remember('fullscreen');await enter();}sync();});
document.getElementById('fullscreen-yes').onclick=()=>{attempted=true;remember('fullscreen');prompt.close();void enter();};
function decline(){remember('normal');prompt.close();}document.getElementById('fullscreen-no').onclick=decline;prompt.addEventListener('cancel',e=>{e.preventDefault();decline();});
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,sync);
// Returning users can enter only during a real user gesture, including when a pairing link auto-connects.
document.addEventListener('click',e=>{if(!attempted&&preference==='fullscreen'&&!current()&&!prompt.open&&!e.target.closest('#fullscreen, #fullscreen-prompt, a')){attempted=true;void enter();}},true);
if(!preference&&request&&document.fullscreenEnabled!==false)prompt.showModal();sync();
