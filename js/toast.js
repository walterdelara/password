const region=()=>document.getElementById('app-toasts');
let serial=0;
const cleanup=new WeakMap();
export function toast(title,message='',kind='info'){
 const host=region();if(!host)return;
 const dialogs=[...document.querySelectorAll('dialog[open]')];const parent=dialogs.at(-1)||document.body;if(host.parentElement!==parent){if(typeof host.hidePopover==='function'&&host.matches(':popover-open'))host.hidePopover();parent.append(host);}
 const item=document.createElement('button');item.type='button';item.className='app-toast';item.dataset.kind=kind;item.dataset.toastId=String(++serial);
 item.setAttribute('aria-label',`${title}${message ? ': '+message : ''}. Dismiss notification`);
 const icon=document.createElement('i');icon.className='fa-solid '+({success:'fa-circle-check',warning:'fa-triangle-exclamation',error:'fa-circle-exclamation',info:'fa-circle-info'}[kind]||'fa-circle-info');icon.setAttribute('aria-hidden','true');
 const text=document.createElement('span'),heading=document.createElement('strong'),body=document.createElement('span');body.className='toast-message';heading.textContent=title;body.textContent=message;text.append(heading,body);item.append(icon,text);
 let timer,exitTimer;const remove=()=>{clearTimeout(timer);clearTimeout(exitTimer);item.remove();if(!host.children.length&&typeof host.hidePopover==='function'&&host.matches(':popover-open'))host.hidePopover();};
 const dismiss=()=>{if(item.classList.contains('is-leaving'))return;clearTimeout(timer);item.classList.add('is-leaving');if(document.documentElement.dataset.motion==='reduced'||matchMedia('(prefers-reduced-motion: reduce)').matches){remove();return;}item.addEventListener('animationend',e=>{if(e.animationName==='toast-out')remove();});exitTimer=setTimeout(remove,350);};
 cleanup.set(item,remove);item.addEventListener('click',dismiss);host.append(item);
 while(host.children.length>3)cleanup.get(host.firstElementChild)?.();
 if(typeof host.showPopover==='function'){try{if(typeof host.hidePopover==='function'&&host.matches(':popover-open'))host.hidePopover();host.showPopover();}catch{}}
 timer=setTimeout(dismiss,4500);
}
document.addEventListener('close',e=>{const host=region();if(host&&e.target.contains(host)){if(typeof host.hidePopover==='function'&&host.matches(':popover-open'))host.hidePopover();document.body.append(host);if(host.children.length&&typeof host.showPopover==='function'){try{host.showPopover();}catch{}}}},true);
