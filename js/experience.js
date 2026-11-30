import { clampVolume, resolveTheme } from './experience-policy.js';
import { sfx } from './audio.js';
const $ = id => document.getElementById(id);
const prefix='password-game-';
function read(key, fallback){try{return localStorage.getItem(prefix+key)??fallback;}catch{return fallback;}}
function save(key,value){try{localStorage.setItem(prefix+key,String(value));}catch{}}
const media=matchMedia('(prefers-color-scheme: dark)');
const themes=['light','dark','system'];
let theme=read('theme','light');if(!themes.includes(theme))theme='light';
function syncTheme(){document.documentElement.dataset.theme=resolveTheme(theme,media.matches);document.querySelectorAll('[data-theme-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===theme)));}
document.querySelectorAll('[data-theme-choice]').forEach(b=>b.addEventListener('click',()=>{theme=b.dataset.themeChoice;save('theme',theme);syncTheme();}));
media.addEventListener('change',syncTheme);syncTheme();
for(const [key,fallback] of [['master',100],['effects',80],['timer',60]]){
 const input=$('volume-'+key),out=$('volume-'+key+'-value');
 const sync=()=>{sfx.levels[key]=clampVolume(input.value,fallback);out.textContent=sfx.levels[key]+'%';};
 input.value=clampVolume(read('volume-'+key,null),fallback);sync();
 input.addEventListener('input',()=>{sync();save('volume-'+key,input.value);});
}
const vibration=$('vibration-toggle');vibration.checked=read('vibration','off')==='on';sfx.vibration=vibration.checked;
if(typeof navigator.vibrate!=='function'){vibration.disabled=true;$('vibration-note').textContent='Not supported by this browser.';}
vibration.addEventListener('change',()=>{sfx.vibration=vibration.checked;save('vibration',vibration.checked?'on':'off');if(!vibration.checked)navigator.vibrate?.(0);});
$('settings-rules-btn').addEventListener('click',()=>{$('settings-modal').close();$('rules-modal').classList.remove('hidden');});
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]'))return;if(e.key.toLowerCase()==='f'&&$('rules-modal').classList.contains('hidden')){e.preventDefault();$('fullscreen-btn').click();}if(e.key==='Escape'&&!$('rules-modal').classList.contains('hidden'))$('rules-modal').classList.add('hidden');});

// Desktop category navigation; on mobile all sections remain available in order.
const settingsContent=document.querySelector('#settings-modal .settings-content');
const categoryButtons=[...document.querySelectorAll('[data-settings-category]')];
function selectSettingsCategory(key){
 settingsContent.dataset.activeCategory=key;
 categoryButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.settingsCategory===key)));
 settingsContent.scrollTop=0;
}
categoryButtons.forEach(button=>button.addEventListener('click',()=>selectSettingsCategory(button.dataset.settingsCategory)));
selectSettingsCategory('appearance');
