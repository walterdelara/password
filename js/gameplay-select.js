// Native select remains the source of truth; the styled disclosure uses real buttons.
export function enhanceGameplaySelect(select) {
    const wrapper = document.createElement('div');
    wrapper.className = 'gameplay-select';
    select.before(wrapper);
    wrapper.append(select);
    select.hidden = true;
    const label = document.querySelector(`label[for="${select.id}"]`);
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.id = `${select.id}-trigger`;
    trigger.className = 'gameplay-select-trigger';
    trigger.setAttribute('aria-expanded', 'false');
    const list = document.createElement('div');
    list.id = `${select.id}-choices`;
    list.className = 'gameplay-select-list';
    list.hidden = true;
    list.setAttribute('role', 'group');
    list.setAttribute('aria-label', label.textContent);
    trigger.setAttribute('aria-controls', list.id);
    label.htmlFor = trigger.id;
    const text = document.createElement('span');
    const arrow = document.createElement('i');
    arrow.className = 'fa-solid fa-chevron-down';
    arrow.setAttribute('aria-hidden','true');
    trigger.append(text, arrow);
    wrapper.append(trigger, list);
    const choices = Array.from(select.options, option => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'gameplay-select-option';
        button.dataset.value = option.value;
        const caption = document.createElement('span');
        caption.textContent = option.textContent;
        const check = document.createElement('i');
        check.className = 'fa-solid fa-check';
        check.setAttribute('aria-hidden','true');
        button.append(caption,check);
        button.addEventListener('click', () => {
            select.value = option.value;
            select.dispatchEvent(new Event('change',{bubbles:true}));
            close();
            trigger.focus();
        });
        list.append(button);
        return button;
    });
    function sync() {
        text.textContent = select.selectedOptions[0]?.textContent || '';
        trigger.setAttribute('aria-label', `${label.textContent}: ${text.textContent}`);
        for (const button of choices) button.setAttribute('aria-pressed', String(button.dataset.value === select.value));
    }
    function close() { list.hidden = true; trigger.setAttribute('aria-expanded','false'); }
    const dialog = select.closest('dialog');
    const fields = select.closest('.gameplay-options-fields');
    function positionList() {
        const d = dialog.getBoundingClientRect(), t = trigger.getBoundingClientRect();
        const f = fields.getBoundingClientRect();
        const inset = 10, gap = 5;
        // Prefer the scrollable form area so the header and Apply button remain clear.
        const withinBelow = f.bottom - t.bottom - gap;
        const withinAbove = t.top - f.top - gap;
        const useFields = Math.max(withinAbove, withinBelow) >= 90;
        const below = useFields ? withinBelow : d.bottom - inset - t.bottom - gap;
        const above = useFields ? withinAbove : t.top - d.top - inset - gap;
        const down = below >= 180 || below >= above;
        const height = Math.max(0, Math.min(180, down ? below : above));
        list.style.width = `${t.width}px`;
        list.style.maxHeight = `${height}px`;
        list.style.left = `${t.left - d.left - dialog.clientLeft}px`;
        list.style.top = `${(down ? t.bottom + gap : t.top - gap - list.offsetHeight) - d.top - dialog.clientTop}px`;
    }
    function open() {
        document.querySelectorAll('.gameplay-select-trigger[aria-expanded="true"]').forEach(button => {if(button !== trigger) button.click();});
        list.hidden = false;
        trigger.setAttribute('aria-expanded','true');
        positionList();
        const selected = choices.find(button=>button.dataset.value===select.value)||choices[0];
        selected?.focus({preventScroll:true});
        if(selected) list.scrollTop = Math.max(0, selected.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop - list.clientHeight/2);
    }
    trigger.addEventListener('click',()=>list.hidden?open():close());
    wrapper.addEventListener('keydown',event=>{
        if(event.key==='Escape'&&!list.hidden){event.preventDefault();event.stopPropagation();close();trigger.focus();}
        if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
            event.preventDefault();
            if(list.hidden){open();return;}
            const index=choices.indexOf(document.activeElement);
            const next=event.key==='Home'?0:event.key==='End'?choices.length-1:(index+(event.key==='ArrowDown'?1:-1)+choices.length)%choices.length;
            const choice = choices[next];
            choice?.focus({preventScroll:true});
            if(choice){const y=choice.getBoundingClientRect().top-list.getBoundingClientRect().top+list.scrollTop;if(y < list.scrollTop) list.scrollTop=y;else if(y+choice.offsetHeight > list.scrollTop+list.clientHeight) list.scrollTop=y+choice.offsetHeight-list.clientHeight;}
        }
    });
    wrapper.addEventListener('focusout',event=>{if(event.relatedTarget&&!wrapper.contains(event.relatedTarget))close();});
    document.addEventListener('pointerdown',event=>{if(!wrapper.contains(event.target))close();});
    select.addEventListener('change',sync);
    dialog.addEventListener('close',close);
    fields.addEventListener('scroll',()=>{if(!list.hidden)close();});
    window.addEventListener('resize',()=>{if(!list.hidden)close();});
    sync();
    return sync;
}
