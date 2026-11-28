/* ===== Browser history: back/forward between views, instruments and notes ===== */
let PUSH_NEXT = false;
const markPush = () => { PUSH_NEXT = true; };
function setHash(h){
  try{
    if(PUSH_NEXT && location.hash !== '#'+h) history.pushState(null, '', '#'+h);
    else history.replaceState(null, '', '#'+h);
  }catch(e){}
  PUSH_NEXT = false;
}
function restoreFromHash(){
  const h = location.hash.replace('#','');
  if(!h) return;
  const [a,b,...rest] = h.split('-');
  if(a==='percussion'){ PUSH_NEXT = false; showPerc(b); PUSH_NEXT = false; return; }
  if(!INSTRUMENTS.some(i=>i.id===a)) return;
  PUSH_NEXT = false;
  if(SC.playing) stopScale();
  const v = HASHV[b] || 'note';
  S.hargs = rest;
  const note = (b && !HASHV[b]) ? parseNote(b) : S.note;
  if(S.view!==v && typeof leaveView==='function') leaveView(S.view, v);
  S.view = v;
  selectInst(a, note);
  setView(S.view);
}

