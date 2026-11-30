/** @typedef {{type:'action',action:'correct'|'pass'|'foul',revision:number}|{type:'ping',id:number}|{type:'quality',rtt:number}} ClientMessage */
/** @param {unknown} value @returns {value is Record<string, unknown>} */
export function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}
/** Accept only the small, documented client message shapes. @param {unknown} value @returns {value is ClientMessage} */
export function validClientMessage(value) {
  if (!isRecord(value)) return false;
  const keys = Object.keys(value);
  if (value.type === 'action') return keys.length === 3 && keys.every(k=>['type','action','revision'].includes(k)) && (value.action === 'correct' || value.action === 'pass' || value.action === 'foul') && typeof value.revision === 'number' && Number.isSafeInteger(value.revision) && value.revision >= 0;
  if (value.type === 'ping') return keys.length === 2 && typeof value.id === 'number' && Number.isSafeInteger(value.id) && value.id >= 0;
  if (value.type === 'quality') return keys.length === 2 && typeof value.rtt === 'number' && Number.isFinite(value.rtt) && value.rtt >= 0 && value.rtt <= 60000;
  return false;
}
/** Per-transport fixed-window limiter; no unbounded tracking map. @param {{start:number,count:number}} budget @param {number} now @param {number} [limit] @param {number} [windowMs] */
export function consumeBudget(budget, now, limit=40, windowMs=1000) {
  if (now < budget.start || now - budget.start >= windowMs) { budget.start=now; budget.count=0; }
  if (budget.count >= limit) return false;
  budget.count++;
  return true;
}
/** Bound the shape of received snapshots before rendering. @param {unknown} value @param {string} mode */
export function validSnapshot(value, mode) {
  if (!isRecord(value) || value.type !== 'state' || value.mode !== mode || !['referee','audience'].includes(mode)) return false;
  if (typeof value.phase !== 'string' || !['home','setup','draw','roll','ready','playing','turnSummary','leaderboard'].includes(value.phase)) return false;
  if (mode === 'audience' && (Object.hasOwn(value,'word') || value.canControl === true)) return false;
  if (!Array.isArray(value.rack) || value.rack.length > 10 || !value.rack.every(item => isRecord(item) && typeof item.letter === 'string' && /^[A-Z]$/.test(item.letter) && typeof item.status === 'string' && ['pending','passed','solved','foul'].includes(item.status) && typeof item.current === 'boolean')) return false;
  if (value.results !== undefined && (!Array.isArray(value.results) || value.results.length > 50 || !value.results.every(t=>isRecord(t) && typeof t.name === 'string' && t.name.length <= 128 && typeof t.score === 'number' && Number.isFinite(t.score) && t.score >= 0 && t.score <= 50 && typeof t.elapsedMs === 'number' && Number.isFinite(t.elapsedMs) && t.elapsedMs >= 0 && Array.isArray(t.roundScores) && t.roundScores.length <= 5 && t.roundScores.every(s=>Number.isInteger(s)&&s>=0&&s<=10)))) return false;
  for (const k of ['team','giver','guesser','letter','word','pauseReason']) if (value[k] != null && (typeof value[k] !== 'string' || String(value[k]).length > 512)) return false;
  return true;
}
