import { WORD_BANK } from './words.js';
import { CATEGORY_WORDS } from './category-words.js';
export const CATEGORIES = Object.freeze({general:'General',animals:'Animals',food:'Food & Drinks',technology:'Technology',movies:'Movies & TV',places:'Places',sports:'Sports',objects:'Objects',filipino:'Filipino Words',mixed:'Mixed'});
export const DIFFICULTIES = Object.freeze({easy:'Easy',normal:'Normal',hard:'Hard',random:'Random'});
const TIERS = ['easy','normal','hard'];
const normalized = word => word.trim().toUpperCase().replace(/\s+/g,' ');
const curated = Object.entries(CATEGORY_WORDS).flatMap(([category, tiers]) => Object.entries(tiers).flatMap(([difficulty, text]) => text.split(';').filter(Boolean).map(pair => {const [word,hint] = pair.split(':');return {word:normalized(word),hint,category,difficulty};})));
// Keep the original general bank, except entries now explicitly classified in General.
const generalCurated = new Set(curated.filter(x=>x.category==='general').map(x=>x.word));
const original = Object.values(WORD_BANK).flat().filter(x=>!generalCurated.has(normalized(x.word))).map(x=>({...x,word:normalized(x.word),category:'general',difficulty:'normal'}));
const all = [...curated,...original];
export function getPool(category='general', difficulty='normal') {
  if (!(category in CATEGORIES) || !(difficulty in DIFFICULTIES)) throw new Error('Unknown word settings');
  // Mixed means English categories; Filipino is a separate language choice.
  // Prefer the explicit curated difficulty when a word appears in several categories.
  const seen = new Set();
  return all.filter(x=>category==='mixed'?x.category!=='filipino':x.category===category).filter(x=>{
    if(seen.has(x.word))return false;seen.add(x.word);return true;
  }).filter(x=>difficulty==='random'||x.difficulty===difficulty);
}
export function quota(difficulty) {return difficulty==='random'?[4,3,3]:TIERS.map(t=>t===difficulty?10:0);}
function shuffle(items,random){const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
// Choose a minimum-cost set of ten distinct letters. Each letter can contribute
// one word; counts per tier are exact. Cost prioritizes unused words, then low
// prior usage, so repeats happen only when no all-new valid deck exists.
export function generateDeck({category='general',difficulty='normal',usage=new Map(),random=Math.random}={}) {
  const pool=getPool(category,difficulty), target=quota(difficulty), groups=new Map();
  for(const entry of shuffle(pool,random)){
    const letter=entry.word[0], tier=TIERS.indexOf(entry.difficulty), key=usage.get(entry.word)||0;
    if(!groups.has(letter))groups.set(letter,[null,null,null]);
    const choices=groups.get(letter);if(!choices[tier]||key<choices[tier].used)choices[tier]={entry,used:key};
  }
  let dp=new Map([['0,0,0',{counts:[0,0,0],repeats:0,uses:0,entries:[]}]]);
  for(const [,choices] of shuffle([...groups],random)){
    const next=new Map(dp);
    for(const prior of dp.values())for(let t=0;t<3;t++){
      const choice=choices[t];if(!choice||prior.counts[t]>=target[t])continue;
      const counts=[...prior.counts];counts[t]++;const k=counts.join(',');
      const candidate={counts,repeats:prior.repeats+Number(choice.used>0),uses:prior.uses+choice.used,entries:[...prior.entries,choice.entry]};
      const existing=next.get(k);
      if(!existing||candidate.repeats<existing.repeats||(candidate.repeats===existing.repeats&&candidate.uses<existing.uses))next.set(k,candidate);
    }
    dp=next;
  }
  const best=dp.get(target.join(','));if(!best)throw new Error('Not enough distinct letters for this category and difficulty.');
  return shuffle(best.entries,random).map(entry=>{usage.set(entry.word,(usage.get(entry.word)||0)+1);return {...entry,letter:entry.word[0],status:'pending'};});
}
export function poolStats(category,difficulty){const pool=getPool(category,difficulty);return {words:pool.length,letters:new Set(pool.map(x=>x.word[0])).size,tiers:TIERS.map(t=>pool.filter(x=>x.difficulty===t).length)};}
