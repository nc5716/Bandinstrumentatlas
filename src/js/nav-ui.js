/* ===== Navigation UI: Home overview ===== */
// A function, not a top-level const: init() runs before this file's top level is evaluated
function homeCards(){ return [
  ['note','Note','How to play any note, plus alternates and trills.'],
  ['range','Range chart','Every note on your instrument at a glance.'],
  ['scale','Scales','Practice, audition drill, and your checklist.'],
  ['explore','Explore','Press keys and see what note you get.'],
  ['quiz','Quiz','Build it, name it, or flashcards.'],
  ['tools','Tools','Tuner, drone, metronome, band transposition.'],
  ['learn','Learn','Trouble notes, articulations, rhythms.'],
  ['perc','Percussion','Rudiments, rhythms, mallets and timpani.']
]; }
function renderHome(){
  const box = $('#home');
  if(box.dataset.built) return;
  box.dataset.built = '1';
  box.innerHTML = `<div class="home-bar"><p class="home-logo">BAND ATLAS</p></div>
    <div class="home-body">
      <div class="home-welcome"><h2>Welcome to Band Atlas</h2><p>Fingerings, scales, quizzes and practice tools for every band instrument. Start by picking yours.</p>
        <button class="home-pick" id="home-pick" type="button">Pick your instrument<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
      <h2 class="home-label">WHAT YOU CAN DO HERE</h2>
      <div class="home-grid">${homeCards().map(([k,t,d]) => `<button class="home-card" type="button" data-go="${k}"><span class="hc-t">${esc(t)}</span><span class="hc-d">${esc(d)}</span></button>`).join('')}</div>
    </div>`;
  $('#home-pick').onclick = () => { const sel = $('#inst-sel'); sel.focus(); try{ sel.showPicker(); }catch(e){} };
  $('.home-grid').onclick = e => {
    const b = e.target.closest('.home-card'); if(!b) return;
    store.set({seen:true}); markPush();
    if(b.dataset.go==='perc'){ homeLeave(); showPerc(); } else setView(b.dataset.go);
  };
}
// Leaving Home for Percussion: make the saved view a real one, so hidePerc() never reveals Home.
function homeLeave(){ if(S.view==='home') S.view = 'note'; }
function goHome(){
  if(S.perc) hidePerc();
  try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
  setView('home');
}
