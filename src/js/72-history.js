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
  const r = parseHash(h, INSTRUMENTS.map(i=>i.id), HASHV);
  if(!h){ goHome(true); return; } // back/forward onto a Home entry (empty hash); load never comes through here
  if(!r) return;
  if(r.kind==='perc'){ PUSH_NEXT = false; showPerc(r.sub); PUSH_NEXT = false; return; }
  PUSH_NEXT = false;
  if(SC.playing) stopScale();
  const v = r.view;
  S.hargs = h.split('~')[0].split('-').slice(2);
  const note = r.note ? parseNote(r.note) : S.note;
  if(S.view!==v && typeof leaveView==='function') leaveView(S.view, v);
  S.view = v;
  selectInst(r.inst, note);
  setView(S.view);
}
