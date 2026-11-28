/* ===== Navigation state: pure routing helpers (no DOM, loadable in Node) ===== */
// parseHash('#clarinet-scales~practice', ids, HASHV) -> {kind:'inst', inst, view, note, sub}
// note is the raw token (callers run parseNote); null when the hash has none.
function parseHash(hash, instrumentIds, HASHV){
  const full = String(hash || '').replace(/^#/, '');
  if(!full) return null;
  const t = full.indexOf('~');
  const h = t < 0 ? full : full.slice(0, t);
  const tail = t < 0 ? undefined : (full.slice(t + 1) || undefined);
  const [a, b] = h.split('-');
  if(a === 'percussion') return {kind:'perc', sub:b};
  if(!instrumentIds.includes(a)) return null;
  const isView = !!(b && HASHV && HASHV[b]);
  return {kind:'inst', inst:a, view:isView ? HASHV[b] : 'note', note:(b && !isView) ? b : null, sub:tail};
}
// Inverse of parseHash. defaults (optional) maps view -> default sub, which is omitted.
function buildHash(state, HASHV, defaults){
  if(state.kind === 'perc') return state.sub ? 'percussion-' + state.sub : 'percussion';
  let h = state.inst;
  if(state.view && state.view !== 'note'){
    const tok = Object.keys(HASHV || {}).find(k => HASHV[k] === state.view);
    if(tok) h += '-' + tok;
  } else if(state.note){
    h += '-' + state.note;
  }
  if(state.sub && !(defaults && defaults[state.view] === state.sub)) h += '~' + state.sub;
  return h;
}
// Any existing bfa object counts as seen.
function isFirstVisit(bfaRaw){
  if(!bfaRaw) return true;
  try{
    const o = JSON.parse(bfaRaw);
    return !(o && typeof o === 'object' && !Array.isArray(o));
  }catch(e){ return true; }
}
function startRoute(hash, bfaRaw, instrumentIds, HASHV){
  if(parseHash(hash, instrumentIds, HASHV)) return 'restore-hash';
  return isFirstVisit(bfaRaw) ? 'home' : 'restore-saved';
}
function subFor(view, saved, allowed){
  return allowed.includes(saved) ? saved : allowed[0];
}
if (typeof module!=='undefined') module.exports = {parseHash, buildHash, isFirstVisit, startRoute, subFor};
