import { state } from './state.js';
export const COLORS = ['#c2410c','#0f766e','#1d4ed8','#15803d','#be123c','#a16207','#7e22ce','#0369a1','#9d174d','#475569','#4d7c0f','#92400e','#4338ca','#0e7490','#a21caf','#374151','#ef4444','#f97316','#f59e0b','#eab308','#84cc16','#22c55e','#10b981','#14b8a6','#06b6d4','#0ea5e9','#3b82f6','#6366f1','#8b5cf6','#a855f7','#d946ef','#ec4899','#f43f5e','#78716c','#64748b','#991b1b','#9a3412','#854d0e','#365314','#166534','#065f46','#164e63','#075985','#1e3a8a','#312e81','#581c87','#831843','#881337','#292524','#111827'];
export const ICONS = {Default:[''],Animals:['cat','dog','dragon','fish','frog','horse','hippo','otter','spider','dove','crow','paw','kiwi-bird','shrimp','worm','mosquito'],Things:['bolt','star','fire','gem','crown','shield','rocket','gamepad','dice','heart','key','trophy','anchor','bell','car','bicycle','camera','music','umbrella','lightbulb','book','gift','clock','mug-hot'],People:['user','user-astronaut','user-ninja','user-secret','user-graduate','user-doctor','person-running','person-swimming','people-group','user-tie','user-gear','user-pen'],Sports:['basketball','football','baseball','volleyball','table-tennis-paddle-ball','bowling-ball','dumbbell','medal','person-biking','person-skiing'],Nature:['tree','leaf','seedling','sun','moon','cloud','snowflake','mountain','water','rainbow','clover','meteor'],Food:['apple-whole','lemon','carrot','pizza-slice','burger','ice-cream','cookie','cake-candles','egg','pepper-hot','cheese','bread-slice']};
export function freeColor(){return COLORS.find(c=>!state.teams.some(t=>t.color.toLowerCase()===c));}
export function teamMark(team){return team.icon ? `<i class="fa-solid fa-${team.icon}" aria-hidden="true"></i>` : `#${team.number}`;}
export function paintTeam(el,team){el.style.backgroundColor=team.color;el.style.color='white';}
export function openTeamStyle(team,onSave){
 const $=id=>document.getElementById(id), dialog=$('team-style-dialog');
 let icon=team.icon||'',color=team.color.toLowerCase(),category='Default';
 const taken=new Set(state.teams.filter(t=>t!==team).map(t=>t.color.toLowerCase()));
 const icons=$('team-icon-options'),colors=$('team-color-options'),error=$('style-color-error'),mixer=$('style-mixer'),native=$('style-native-color'),hex=$('style-hex');
 const categories=$('style-categories');
 function preview(){const el=$('team-style-preview');el.innerHTML=teamMark({...team,icon});paintTeam(el,{color});}
 function renderColors(){colors.innerHTML=COLORS.map(c=>`<button type="button" data-color="${c}" style="--swatch:${c}" aria-label="Color ${c}${taken.has(c)?' (in use)':''}" aria-pressed="${c===color}" ${taken.has(c)?'disabled':''} class="style-swatch">${taken.has(c)?'<i class="fa-solid fa-lock"></i>':c===color?'<i class="fa-solid fa-check"></i>':''}</button>`).join('')+`<button type="button" id="style-mixer-toggle" class="style-mixer-toggle" title="Mix custom color" aria-label="Mix custom color" aria-expanded="${!mixer.hidden}"><i class="fa-solid fa-eye-dropper"></i></button>`;}
 function renderIcons(){categories.innerHTML=Object.keys(ICONS).map(c=>`<button type="button" data-category="${c}" aria-pressed="${category===c}">${c}</button>`).join('');icons.innerHTML=ICONS[category].map(i=>`<button type="button" data-icon="${i}" aria-label="${i||'Number'}" title="${i||'Number'}" aria-pressed="${i===icon}" class="style-icon">${i?`<i class="fa-solid fa-${i}"></i>`:'#'+team.number}</button>`).join('');}
 function selectColor(c){c=c.trim().toLowerCase();if(!/^#[0-9a-f]{6}$/.test(c)){error.textContent='Enter a valid six-digit hex color.';return false;}if(taken.has(c)){error.textContent='This color is already used by another team.';return false;}color=c;error.textContent='';native.value=c;hex.value=c.toUpperCase();renderColors();preview();return true;}
 function pane(name){$('style-colors-pane').hidden=name!=='colors';$('style-avatars-pane').hidden=name!=='avatars';dialog.querySelectorAll('[data-pane]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pane===name)));}
 dialog.querySelectorAll('[data-pane]').forEach(b=>b.onclick=()=>pane(b.dataset.pane));
 categories.onclick=e=>{const b=e.target.closest('[data-category]');if(b){category=b.dataset.category;renderIcons();}};
 icons.onclick=e=>{const b=e.target.closest('[data-icon]');if(b){icon=b.dataset.icon;renderIcons();preview();}};
 colors.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.id==='style-mixer-toggle'){mixer.hidden=!mixer.hidden;b.setAttribute('aria-expanded',String(!mixer.hidden));if(!mixer.hidden)mixer.scrollIntoView({block:'nearest'});}else if(b.dataset.color)selectColor(b.dataset.color);};
 native.oninput=()=>{hex.value=native.value.toUpperCase();selectColor(native.value);};
 $('style-apply-color').onclick=()=>selectColor(hex.value);
 hex.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();selectColor(hex.value);}};
 $('team-style-save').onclick=()=>{if(state.teams.some(t=>t!==team&&t.color.toLowerCase()===color)){error.textContent='This color is already in use.';pane('colors');return;}team.icon=icon;team.color=color;dialog.close();onSave();};
 $('team-style-close').onclick=()=>dialog.close();
 category=Object.keys(ICONS).find(c=>ICONS[c].includes(icon))||'Default';mixer.hidden=true;error.textContent='';native.value=color;hex.value=color.toUpperCase();pane('colors');renderColors();renderIcons();preview();dialog.showModal();
}
