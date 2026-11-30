/* ===== Navigation UI: Home overview ===== */
// A function, not a top-level const: init() runs before this file's top level is evaluated
// Home bands (spec B1): [band, band line, cards [view, title, description]]
function homeBands(){ return [
  ['Play', 'Find and hear any note', [
    ['note','Note','How to play any note, with alternates and trills'],
    ['range','Range chart','Every note on your instrument at a glance'],
    ['explore','Explore','Press keys and see what note you get']]],
  ['Practice', 'Scales, tuner and drills', [
    ['scale','Scales','Practice, audition drill and checklist'],
    ['tools','Tools','Tuner, drone, metronome, transposition']]],
  ['Learn', 'Check yourself and go deeper', [
    ['quiz','Quiz','Build it, name it, or flashcards'],
    ['learn','Learn','Trouble notes, articulations, rhythms'],
    ['perc','Percussion','Rudiments, rhythms, mallets and timpani']]]
]; }
// The same icon the tab bar uses for that view (Percussion has no tab, so it gets the drum icon).
function homeTileIcon(k){
  if(k === 'perc') return icon('drum', 24);
  const s = document.querySelector(`.vt[data-v="${k}"] svg`);
  return s ? s.outerHTML.replace('class="vt-ico"', 'class="ht-ico" width="24" height="24"') : '';
}
function renderHome(){
  const box = $('#home'), ins = S.ins, label = ins.name.replace(/\s*\(.*\)\s*$/, ''); // full name, minus any "(...)" note
  box.innerHTML = `<div class="home-body">
      <div class="hm-hero">
        <img class="hm-art" src="flute-patent-901913.webp" alt="" width="1245" height="794" decoding="async">
        <div class="hm-words"><h2>Welcome to Band Atlas</h2><p>Pick an instrument, then find any note, scale or practice tool.</p>
          <button class="hm-pick" id="home-pick" type="button">Pick your instrument</button></div>
      </div>
      <div class="hm-inst"><div><p class="hm-kicker">Your instrument</p><h2 class="hm-name">${esc(ins.name)}</h2><p class="hm-sub">Diagram, key facts, history and care tips.</p></div>
        <button class="btn primary" id="home-about" type="button">Open ${esc(label)} page</button></div>
      ${homeBands().map(([band, line, cards]) => `<section class="hm-band" aria-label="${esc(band)}"><div class="hm-bh"><h3>${esc(band)}</h3><p>${esc(line)}</p></div>
        <div class="hm-cards">${cards.map(([k,t,d]) => `<button class="home-card" type="button" data-go="${k}" aria-label="${esc(t)}, ${esc(d)}"><span class="hc-ic" aria-hidden="true">${homeTileIcon(k)}</span><span class="hc-tx"><span class="hc-t">${esc(t)}</span><span class="hc-d">${esc(d)}</span></span></button>`).join('')}</div></section>`).join('')}
    </div>`;
  const art = box.querySelector('.hm-art');
  art.addEventListener('error', () => { art.hidden = true; });
  if(art.complete && !art.naturalWidth && art.getAttribute('src')) art.hidden = true;
  $('#home-pick').onclick = () => { const sel = $('#inst-sel'); sel.focus(); try{ sel.showPicker(); }catch(e){} };
  $('#home-about').onclick = () => { store.set({seen:true}); markPush(); setView('about'); if(VIEWS.about) focusViewHeading(VIEWS.about.sec); };
  box.querySelectorAll('.hm-cards').forEach(g => g.onclick = e => {
    const b = e.target.closest('.home-card'); if(!b) return;
    store.set({seen:true}); markPush();
    if(b.dataset.go==='perc'){ showPerc(undefined, homeLeave()); focusViewHeading('#perc'); } else { setView(b.dataset.go); focusViewHeading(VIEWS[b.dataset.go].sec); }
  });
}
// Leaving Home for Percussion: make the saved view a real one, so hidePerc() never reveals Home.
// Returns true when it was Home, so the caller can tell showPerc not to save a return point.
function homeLeave(){ const was = S.view==='home'; if(was) S.view = 'note'; return was; }
// By default Home is a new history entry (so Back returns to where you were); replace=true is for init and popstate, which are already at the right entry.
function goHome(replace){
  if(S.perc) hidePerc();
  try{
    if(!replace && location.hash) history.pushState(null, '', location.pathname + location.search);
    else history.replaceState(null, '', location.pathname + location.search);
  }catch(e){}
  PUSH_NEXT = false;
  setView('home');
}
// The instrument used when nothing valid is saved; selectInst and the Percussion Back label share it.
function defaultInstrument(){ return INSTRUMENTS[4]; }

// Keyboard users must not be left on a Home button that just got hidden: focus the new view's heading.
function focusViewHeading(sel){
  const sec = $(sel); if(!sec) return;
  const h = sec.querySelector('h1,h2,h3,.pc-title') || sec;
  h.setAttribute('tabindex', '-1'); h.focus();
}

/* ===== Navigation UI: pinned bar ===== */
// The pinned bar shows the current note; Home and Percussion have no single note, so the readout, prev/next and strip hide there.
function updatePinnedNote(){ const el = $('#pin-note'); if(el && S.ins) el.textContent = nm(S.note); updateChip(); }
// Phone only (CSS): a short instrument label drawn over the transparent select, because a native select always ellipsizes.
function updateChip(){ const el = $('#chip-txt'); if(el && S.ins) el.textContent = S.perc ? 'Perc' : (S.ins.short || S.ins.name); }
// Percussion Back button: returns to the instrument, view and note the user came from.
function percTarget(){
  const b = store.get();
  return { ins: INSTRUMENTS.find(i => i.id===b.lastIns) || defaultInstrument(), view: b.lastView && b.lastView!=='home' && VIEWS[b.lastView] ? b.lastView : 'note', note: b.lastNote };
}
function percBack(){
  const t = percTarget();
  markPush(); selectInst(t.ins.id, t.note); setView(t.view);
  window.scrollTo(0, 0);
}
function syncPinned(){
  const off = noteless(S.view) || !!S.perc;
  const pb = $('#perc-back'); if(pb){ pb.hidden = !S.perc; if(S.perc){ const full = percTarget().ins.name; $('#perc-back-t').textContent = 'Back to ' + full.replace(/\s*\(.*\)\s*$/, ''); pb.setAttribute('aria-label', 'Back to ' + full); pb.title = 'Back to ' + full; } }
  const sel = $('#inst-sel'); if(sel) sel.setAttribute('aria-label', S.perc ? 'Choose an instrument (currently Percussion)' : 'Choose an instrument');
  document.body.classList.toggle('in-perc', !!S.perc);
  ['.strip-wrap', '#pin-note', '#prev', '#next'].forEach(sel => { $(sel).hidden = off; });
  document.body.classList.toggle('no-note', off); updateChip();
}
function openSearch(){ document.body.classList.add('search-open'); $('#search-btn').setAttribute('aria-expanded', 'true'); $('#q').focus(); }
function closeSearch(){ document.body.classList.remove('search-open'); $('#search-btn').setAttribute('aria-expanded', 'false'); }
function initPinned(){
  $('#perc-back').onclick = percBack;
  $('#logo-btn').onclick = () => { goHome(); window.scrollTo(0, 0); };
  $('#search-btn').onclick = () => { if(document.body.classList.contains('search-open')) closeSearch(); else openSearch(); };
  // is-compact: a sentinel near the top of the page leaves the viewport once you scroll; the strip then shrinks
  if(window.IntersectionObserver){
    new IntersectionObserver(([e]) => document.body.classList.toggle('is-compact', !e.isIntersecting)).observe($('#pin-sentinel'));
  }
}

/* ===== Navigation UI: shared sub-tabs ===== */
// Plain functions and var only: init() runs before this file's top level is evaluated.
var SUBTAB_REFOCUS = null; // id of the tab to refocus after the owning view re-renders (keyboard users keep their place)
function savedSub(view){ const s = store.get().sub; return s && typeof s === 'object' ? s[view] : undefined; }
function saveSub(view, id){ const s = store.get().sub; store.set({sub: Object.assign({}, s && typeof s === 'object' ? s : {}, {[view]: id})}); }
function viewTitle(text){ return `<h2 class="view-title">${esc(text)}</h2>`; }
// items: {id, label, hidden?}[]. Hidden items are not drawn. onPick(id) runs on click, Enter and Space.
// Arrow/Home/End only move focus between tabs (manual activation), so arrowing never resets a quiz question or stops audio.
// panelId (optional): the element holding the active tab's content; it gets role=tabpanel and is labelled by the active tab.
function renderSubtabs(container, items, activeId, onPick, label, panelId){
  const shown = items.filter(i => !i.hidden);
  if(!shown.length){ container.innerHTML = ''; return; }
  const cur = shown.some(i => i.id === activeId) ? activeId : shown[0].id;
  const long = shown.some(i => i.label.length > 14);
  const tabId = id => `${container.id}-tab-${id}`;
  container.innerHTML = `<div class="subtabs${long ? ' subtabs-long' : ''}" role="tablist"${label ? ` aria-label="${esc(label)}"` : ''}>${shown.map(i =>
    `<button type="button" class="subtab${i.id === cur ? ' is-on' : ''}" role="tab" id="${esc(tabId(i.id))}" data-id="${esc(i.id)}" aria-selected="${i.id === cur}"${panelId && i.id === cur ? ` aria-controls="${esc(panelId)}"` : ''} tabindex="${i.id === cur ? 0 : -1}">${esc(i.label)}</button>`).join('')}</div>`;
  const list = container.firstElementChild;
  const panel = panelId && document.getElementById(panelId);
  if(panel){ panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', tabId(cur)); }
  const pick = id => {
    SUBTAB_REFOCUS = id; onPick(id);
    if(SUBTAB_REFOCUS === id){ SUBTAB_REFOCUS = null; const b = list.querySelector(`[data-id="${CSS.escape(id)}"]`); if(b) b.focus(); } // view did not re-render
  };
  const rove = id => list.querySelectorAll('.subtab').forEach(b => { const on = b.dataset.id === id; b.tabIndex = on ? 0 : -1; if(on) b.focus(); });
  list.onclick = e => { const b = e.target.closest('.subtab'); if(b && b.dataset.id !== cur) pick(b.dataset.id); };
  list.onkeydown = e => {
    const ids = shown.map(i => i.id), f = document.activeElement && document.activeElement.dataset ? ids.indexOf(document.activeElement.dataset.id) : -1, at = f < 0 ? ids.indexOf(cur) : f;
    const to = e.key === 'ArrowRight' ? (at + 1) % ids.length : e.key === 'ArrowLeft' ? (at - 1 + ids.length) % ids.length : e.key === 'Home' ? 0 : e.key === 'End' ? ids.length - 1 : -1;
    if(to < 0) return;
    e.preventDefault(); e.stopPropagation(); // the page-wide arrow keys step notes; inside a tablist they move between tabs
    rove(ids[to]); // focus only: Enter or Space (a button click) activates
  };
  list.onfocusout = e => { if(!list.contains(e.relatedTarget)) list.querySelectorAll('.subtab').forEach(b => { b.tabIndex = b.dataset.id === cur ? 0 : -1; }); };
  if(SUBTAB_REFOCUS){ const b = list.querySelector(`[data-id="${CSS.escape(SUBTAB_REFOCUS)}"]`); if(b){ b.focus(); SUBTAB_REFOCUS = null; } }
  quietHeadings();
}
