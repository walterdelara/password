export const PROTOCOL = 2;
export const MODES = ['referee', 'audience'];
export const validId = value => typeof value === 'string' && /^[a-f0-9]{32}$/.test(value);
export const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2,'0')).join('');
export function makeLink(base, room, secret, mode) {
  const url = new URL('index.html', base);
  url.hash = new URLSearchParams({spectator:'1',room,secret,mode});
  return url.href;
}
export function parseLink(value, base) {
  try {
    const url = new URL(value, base), params = new URLSearchParams(url.hash.slice(1));
    const room = params.get('room'), secret = params.get('secret'), mode = params.get('mode') || 'referee';
    if (['https:','http:'].includes(url.protocol) && /^password-[a-f0-9]{32}$/.test(room) && validId(secret) && MODES.includes(mode)) return {room,secret,mode};
  } catch { /* invalid link */ }
  return null;
}
export function authorize(metadata, secrets, blocked) {
  if (!metadata || Array.isArray(metadata) || !validId(metadata.secret) || metadata.protocol !== PROTOCOL || !validId(metadata.clientId) || blocked.has(metadata.clientId)) return null;
  return MODES.find(mode => secrets[mode] && metadata.secret === secrets[mode]) || null;
}
// Construct each audience message without any target words or answer history.
export function forMode(snapshot, mode) {
  // Explicit field allowlist, including nested values, so future fields cannot leak answers.
  const identity = t => t ? {name:t.name,number:t.number,icon:t.icon,color:t.color,giver:t.giver,guesser:t.guesser} : null;
  const safe = {type:'state',mode,phase:snapshot.phase,team:snapshot.team,turn:snapshot.turn,total:snapshot.total,
    matchRound:Number.isInteger(snapshot.matchRound)&&snapshot.matchRound>=1&&snapshot.matchRound<=5?snapshot.matchRound:1,
    totalRounds:Number.isInteger(snapshot.totalRounds)&&snapshot.totalRounds>=1&&snapshot.totalRounds<=5?snapshot.totalRounds:1,
    identity:identity(snapshot.identity),teamIcon:snapshot.teamIcon,teamColor:snapshot.teamColor,teamNumber:snapshot.teamNumber,
    elapsedMs:snapshot.elapsedMs,giver:snapshot.giver,guesser:snapshot.guesser,letter:snapshot.letter,time:snapshot.time,
    duration:snapshot.duration,score:snapshot.score,rack:(snapshot.rack||[]).map(x=>({letter:x.letter,status:x.status,current:x.current}))};
  if (mode === 'referee') safe.word = snapshot.word || '';
  if (Array.isArray(snapshot.results)) safe.results = snapshot.results.map(t=>({...identity(t),score:t.score,elapsedMs:t.elapsedMs,roundScores:Array.isArray(t.roundScores)?t.roundScores.filter(x=>Number.isInteger(x)&&x>=0&&x<=10).slice(0,5):[]}));
  return safe;
}
export function quality(ms) {
  if (!Number.isFinite(ms) || ms < 0) return 'Measuring…';
  return ms < 150 ? 'Good' : ms < 400 ? 'Fair' : 'Slow';
}
