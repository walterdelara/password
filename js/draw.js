import { teamMark } from './team-style.js';
import { state } from './state.js';
import { showScreen } from './ui.js';
import { prepareRoleRollScreen } from './roles.js';
import { renderTeamInputs } from './lobby.js';
import { sfx } from './audio.js';
import { launchConfetti } from './effects.js';
const $ = id => document.getElementById(id);
let generation = 0, rolling = false;
export function shuffledTeams(teams, random = Math.random) {
    const order = [...teams];
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
}
function sound(method) { try { sfx[method](); } catch {} }
export function startTeamDraw() {
    if (state.teams.length < 2) { prepareRoleRollScreen(); return; }
    const token = ++generation, candidates = [...state.teams];
    const reel = $('draw-reel'), list = $('draw-order'), next = $('draw-continue'), screen = $('screen-draw');
    const viewport = reel.parentElement, panel = list.parentElement;
    const counter = $('draw-countdown'), meter = $('draw-meter-fill');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const n = candidates.length, start = 0, buffer = Math.ceil(12 / n) * n, count = buffer * 2 + n + 2;
    const mod = (x, m) => ((x % m) + m) % m;
    let order, target, previous, elapsed = 0, lastIndex = start, lastCount = '';
    rolling = true; screen.dataset.phase = 'ready'; panel.hidden = true;
    next.disabled = true; next.textContent = 'Drawing…';
    $('draw-title').textContent = 'Who goes first?'; $('draw-status').textContent = 'Get ready for the draw!';
    counter.textContent = '3'; meter.style.width = '0%';
    list.replaceChildren(); reel.replaceChildren(); showScreen('draw');
    // A fixed strip of physical cards. No team content is changed during motion.
    for (let i = 0; i < count; i++) {
        const team = candidates[i % n], card = document.createElement('div');
        const icon = document.createElement('div'), name = document.createElement('span');
        card.className = 'draw-card'; icon.className = 'draw-team-mark';
        icon.innerHTML = teamMark(team); name.textContent = team.name;
        card.style.setProperty('--card-color', team.color); card.dataset.teamNumber = team.number;
        card.append(icon, name); reel.append(card);
    }
    function position(index) {
        const width = viewport.clientWidth;
        const gap = Math.max(14, Math.min(28, width * .018));
        const cardWidth = Math.max(190, Math.min(440, width * (width < 600 ? .72 : .28)));
        const pitch = cardWidth + gap;
        reel.style.setProperty('--draw-card-width', `${cardWidth}px`);
        reel.style.setProperty('--draw-card-gap', `${gap}px`);
        // Wrap only at a complete team cycle: identical cards occupy identical screen positions.
        const wrapped = buffer + mod(index, n);
        reel.style.setProperty('transform', `translate3d(${width / 2 - cardWidth / 2 - pitch * wrapped}px,0,0)`, 'important');
    }
    position(start);
    function finish() {
        if (token !== generation) return;
        screen.dataset.phase = 'order';
        $('draw-title').textContent = 'Tournament turn order';
        $('draw-status').textContent = `${order[0].name} plays first. Every team gets a turn.`;
        panel.hidden = false; list.scrollTop = 0;
        order.forEach((team,i) => {
            const item=document.createElement('div'); item.className='draw-order-item';
            const rank=document.createElement('strong'), name=document.createElement('span'), mark=document.createElement('span');
            rank.textContent=String(i+1).padStart(2,'0'); name.textContent=team.name;
            mark.className='order-mark'; mark.style.backgroundColor=team.color; mark.innerHTML=teamMark(team);
            item.append(rank,mark,name); if(i===0){const first=document.createElement('small');first.textContent='FIRST';item.append(first);} list.append(item);
        });
        rolling=false; next.disabled=false; next.textContent='Continue';
    }
    function frame(now) {
        if (token !== generation) return;
        if (previous !== undefined && !document.hidden) elapsed += Math.min(100, now-previous);
        previous=now;
        if(elapsed<2400){const value=String(3-Math.floor(elapsed/800));if(value!==lastCount){counter.textContent=value;lastCount=value;sound('playTick');}position(start);requestAnimationFrame(frame);return;}
        counter.textContent=''; screen.dataset.phase='rolling';
        const t=elapsed-2400, fast=2400, slow=3800, pivot=28;
        let index;
        if(t<fast){const p=t/fast;index=start+28*p*p;$('draw-status').textContent='Teams are racing…';}
        else {
            if(!order){
                order=shuffledTeams(candidates);
                const chosen=candidates.indexOf(order[0]);
                const minimum=pivot+Math.max(n, 30);
                target=minimum+mod(chosen-minimum,n);
            }
            const p=Math.min(1,(t-fast)/slow);
            // Monotonic cubic Hermite braking, matching the incoming velocity when possible.
            const distance=target-pivot;
            const slope=Math.min(3, (56/fast)*slow/distance);
            index=pivot+distance*((slope-2)*p**3+(3-2*slope)*p**2+slope*p);
            $('draw-status').textContent=p>.78?'Almost there…':'Slowing down…';
        }
        meter.style.width=`${Math.min(100,t/(fast+slow)*100)}%`;
        position(reduced?Math.round(index):index);
        const nearest=Math.round(index); if(nearest!==lastIndex){lastIndex=nearest;sound('playRollTick');}
        if(t<fast+slow){requestAnimationFrame(frame);return;}
        position(target); state.teams=order;state.activeTeamIndex=0;
        screen.dataset.phase='revealed';reel.children[buffer+mod(target,n)].classList.add('is-winner');
        $('draw-title').textContent='First on stage!';$('draw-status').textContent=`${order[0].name} goes first!`;
        sound('playWin');if(!reduced){try{launchConfetti();}catch{}}
        setTimeout(finish,1500);
    }
    requestAnimationFrame(frame);
}
$('draw-back').addEventListener('click',()=>{generation++;rolling=false;renderTeamInputs();showScreen('setup');});
$('draw-continue').addEventListener('click',()=>{if(!rolling)prepareRoleRollScreen();});
