/* ===== Events ===== */
function init(){
  const saved = store.get();
  S.labels = saved.labels !== false; S.anim = saved.anim !== false;
  S.acc = SPELL[saved.acc] ? saved.acc : 'mixed'; PCN = SPELL[S.acc];
  document.querySelectorAll('.acc-b').forEach(b => { const on = b.dataset.a===S.acc; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  S.view = VIEWS[saved.view] && !['quiz','home'].includes(saved.view) ? saved.view : 'note';
  initScales();
  $('#opt-labels').checked = S.labels; $('#opt-anim').checked = S.anim;
  document.documentElement.classList.toggle('no-anim', !S.anim);
  let id = saved.ins, note = saved.note;
  const h = location.hash.replace('#','');
  const ids = INSTRUMENTS.map(i => i.id);
  let rawBfa = null; try{ rawBfa = localStorage.getItem('bfa'); }catch(e){}
  const route = startRoute(h, rawBfa, ids, HASHV);
  const parsed = route==='restore-hash' ? parseHash(h, ids, HASHV) : null;
  if(parsed && parsed.kind==='inst'){ id = parsed.inst; S.view = parsed.view; S.hargs = h.split('~')[0].split('-').slice(2); note = parsed.note ? parseNote(parsed.note) : null; }
  const percStart = (parsed && parsed.kind==='perc') || (!h && id==='percussion');
  // Percussion has no instrument of its own: keep the instrument the user came from behind it (so Home -> a tab opens that one)
  if(id==='percussion') id = ids.includes(saved.lastIns) ? saved.lastIns : null;
  selectInst(id || 'clarinet', note);
  setView(S.view);
  if(route==='home'){ goHome(true); if(rawBfa===null){ try{ localStorage.removeItem('bfa'); }catch(e){} renderHome(); } } // a first visit stays first until a card or instrument is picked
  if(percStart) showPerc(parsed && parsed.kind==='perc' ? parsed.sub : undefined, true);
  document.querySelectorAll('.vt').forEach(b => b.onclick = () => { if(b.dataset.v==='home'){ if(S.view!=='home' || S.perc){ goHome(); window.scrollTo(0, 0); } } else if(S.view!==b.dataset.v){ markPush(); setView(b.dataset.v); } });
  document.querySelectorAll('.acc-b').forEach(b => b.onclick = () => setAcc(b.dataset.a));
  $('#ov-grid').addEventListener('click', e => { const b = e.target.closest('.ov'); if(b){ markPush(); S.note = +b.dataset.n; setView('note'); window.scrollTo({top: $('.ihead').offsetTop - 70}); } });

  if(matchMedia('(min-width: 981px)').matches) $('#lg-d').open = true;
  $('#ih-info').onclick = () => { const m = $('#ih-more'), open = m.hidden; m.hidden = !open; $('#ih-info').setAttribute('aria-expanded', open); $('#ih-info').querySelector('.ih-info-t').textContent = open ? 'Hide details' : 'About this diagram'; };
  const sb = $('#set-btn'), sp = $('#set-pop');
  sb.onclick = e => { e.stopPropagation(); sp.hidden = !sp.hidden; sb.setAttribute('aria-expanded', !sp.hidden); };
  document.addEventListener('click', e => { if(!sp.hidden && !e.target.closest('.set')){ sp.hidden = true; sb.setAttribute('aria-expanded', false); } });
  document.addEventListener('keydown', e => { if(e.key==='Escape' && !sp.hidden){ sp.hidden = true; sb.setAttribute('aria-expanded', false); sb.focus(); } });
  const hdr = document.querySelector('header.top'), setH = () => document.documentElement.style.setProperty('--hdr', hdr.offsetHeight+'px');
  initPinned();
  setH(); if(window.ResizeObserver) new ResizeObserver(setH).observe(hdr); else addEventListener('resize', setH);
  $('#inst-sel').addEventListener('change', e => { markPush(); if(e.target.value==='percussion'){ showPerc(undefined, homeLeave()); } else { selectInst(e.target.value, S.note); if(S.view==='home'){ store.set({seen:true}); setView('note'); } } });
  $('#inst-var').addEventListener('click', e => { const b = e.target.closest('.var-b'); if(b && b.dataset.id!==S.ins.id){ markPush(); selectInst(b.dataset.id, S.note); } });
  window.addEventListener('popstate', restoreFromHash);
  $('#strip').addEventListener('click', e => { const b = e.target.closest('.nk'); if(b && !b.disabled) selectNote(+b.dataset.n); });
  $('#prev').onclick = () => { const m = findStep(-1); if(m!=null) selectNote(m); };
  $('#next').onclick = () => { const m = findStep(1); if(m!=null) selectNote(m); };
  $('#play').onclick = () => playNote(S.note);
  document.addEventListener('click', e => { const b = e.target.closest('.play-tr'); if(b) playTrill(+b.dataset.lo, +b.dataset.hi); });
  $('#opt-labels').onchange = e => { S.labels = e.target.checked; store.set({labels:S.labels}); renderNote(); };
  $('#opt-anim').onchange = e => { S.anim = e.target.checked; store.set({anim:S.anim}); document.documentElement.classList.toggle('no-anim', !S.anim); };
  document.addEventListener('keydown', e => {
    if(e.target.closest('input,textarea')) return;
    const noNote = noteless(S.view) || S.perc; // arrows step notes only where a note applies
    if(!noNote && e.key==='ArrowRight'){ const m=findStep(1); if(m!=null){ selectNote(m); e.preventDefault(); } }
    if(!noNote && e.key==='ArrowLeft'){ const m=findStep(-1); if(m!=null){ selectNote(m); e.preventDefault(); } }
    if(e.key==='/'){ e.preventDefault(); openSearch(); }
  });
  const q = $('#q'); let sel = -1;
  q.addEventListener('input', () => { sel = -1; renderResults(search(q.value), true); });
  q.addEventListener('focus', () => { renderResults(q.value.trim() ? search(q.value) : [], true); });
  q.addEventListener('keydown', e => {
    const box = $('#results'), items = [...box.querySelectorAll('.res')];
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); if(!items.length) return; sel = (sel + (e.key==='ArrowDown'?1:-1) + items.length) % items.length; items.forEach((it,i)=>it.classList.toggle('is-sel', i===sel)); items[sel].scrollIntoView({block:'nearest'}); }
    if(e.key==='Enter'){ e.preventDefault(); const list = box._list||[]; if(list.length) goResult(list[Math.max(sel,0)]); q.blur(); }
    if(e.key==='Escape'){ box.hidden = true; q.blur(); const wasOpen = document.body.classList.contains('search-open'); closeSearch(); if(wasOpen && $('#search-btn').offsetParent) $('#search-btn').focus(); }
  });
  $('#results').addEventListener('click', e => { const x = e.target.closest('.ex'); if(x){ q.value = x.textContent; q.focus(); renderResults(search(q.value)); return; } const b = e.target.closest('.res'); if(b) goResult($('#results')._list[+b.dataset.i]); });
  document.addEventListener('click', e => { if(!e.target.closest('.search')) $('#results').hidden = true; if(!e.target.closest('.search, #search-btn')) closeSearch(); });
  // sources
  $('#sources').innerHTML = Object.values(SRC).map(s => `<li><a href="${s.u}" target="_blank" rel="noopener">${esc(s.t)}</a></li>`).join('');
}

