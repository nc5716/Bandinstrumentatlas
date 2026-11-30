/* ===== Quiz & flashcards ===== */
const QZ = { mode:'build', range:'va', key:'all', showName:true, ins:null, q:null, answered:false, right:0, total:0, streak:0, missed:[], reviewing:false, flipped:false, X:null };
const qzBest = id => (store.get().qzBest||{})[id] || 0;
function qzSaveBest(){ const b = store.get().qzBest || {}; if(QZ.streak > (b[S.ins.id]||0)){ b[S.ins.id] = QZ.streak; store.set({qzBest:b}); } }
function qzPool(){
  const ins = S.ins, R = VA[ins.id];
  let lo = ins.min, hi = ins.max;
  if(QZ.range==='va' && R){ lo = R.chrom[0]; hi = R.chrom[1]; }
  if(QZ.range==='low'){ lo = R ? R.chrom[0] : ins.min; hi = lo + 19; }
  let pcs = null;
  if(QZ.key!=='all'){ const [L,a] = QZ.key.split(',').map(Number), t = NAT[L]+a; pcs = new Set(SCALE_TYPES.major.up.map(s => ((t+s)%12+12)%12)); }
  const out = [];
  for(let m=lo; m<=hi; m++) if(fingerings(ins,m).length && (!pcs || pcs.has(m%12))) out.push(m);
  return out;
}
const pick = a => a[Math.floor(Math.random()*a.length)];
const shuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
function qzNewState(){ return {keys:{}, valves:new Set(), thumb:false, pos:1, atts:new Set()}; }
function qzStateFrom(ins, f){
  const X = qzNewState();
  if(!ins.brass) X.keys = {...f.keys};
  else if(ins.brass.type==='slide'){ X.pos = f.pos; if(f.att){ if(f.attTag==='D') (ins.brass.dep ? ['F','d2'] : (ins.brass.atts||[]).filter(a=>a.tag!=='D').map(a=>a.tag)).forEach(t=>X.atts.add(t)); else X.atts.add(f.attTag); } }
  else { if(f.c!=='0') f.c.split('-').forEach(v=>X.valves.add(v)); X.thumb = f.side==='B♭'; }
  return X;
}
// which written notes does a setting produce?
function qzPlays(ins, X){
  if(ins.brass) return xpBrassNotes(ins, X).notes.map(o=>o.m);
  return (xpIndex(ins).map.get(xpCanon(X.keys)) || []).map(e=>e.m);
}
function qzBrassCandidates(ins){
  const B = ins.brass, out = [];
  if(B.type==='slide'){
    const trig = (B.atts||[]).filter(a=>a.tag!=='D');
    const sets = B.dep ? [[],['F'],['F','d2']] : [[]].concat(trig.map(a=>[a.tag]));
    for(const s of sets) for(let p=1;p<=7;p++){ const X = qzNewState(); X.pos = p; s.forEach(t=>X.atts.add(t)); if(!xpBrassNotes(ins,X).why) out.push(X); }
  } else {
    const combos = (B.valves===4 ? V4 : V3).map(c=>c[0]);
    for(const th of B.type==='horn' && !B.single ? [false,true] : [false]) for(const c of combos){ const X = qzNewState(); if(c!=='0') c.split('-').forEach(v=>X.valves.add(v)); X.thumb = th; out.push(X); }
  }
  return out;
}
function qzNext(){
  const ins = S.ins;
  let pool = QZ.reviewing && QZ.missed.length ? QZ.missed.slice() : qzPool();
  if(!pool.length){ QZ.q = null; return; }
  if(QZ.q && pool.length > 1) pool = pool.filter(m => m!==QZ.q.m);
  const m = pick(pool), q = {m};
  if(QZ.mode==='choose'){
    if(!ins.brass){
      const fs = fingerings(ins, m); q.f = Math.random() < .8 ? fs[0] : pick(fs);
      const same = new Set(qzPlays(ins, qzStateFrom(ins, q.f)));
      let cands = shuffle(qzPool().filter(n => !same.has(n) && Math.abs(n-m) <= 7));
      if(cands.length < 3) cands = shuffle(qzPool().filter(n => !same.has(n)));
      q.opts = shuffle([m, ...cands.slice(0,3)]);
    } else {
      const good = fingerings(ins, m)[0];
      const all = qzBrassCandidates(ins).filter(X => !qzPlays(ins, X).includes(m));
      q.opts = shuffle([{X:qzStateFrom(ins, good), ok:true}, ...shuffle(all).slice(0,3).map(X=>({X, ok:false}))]);
    }
  }
  QZ.q = q; QZ.answered = false; QZ.flipped = false; QZ.seen = false; QZ.X = qzNewState(); QZ.feedback = '';
}
function qzMini(ins, X){ return `<span class="qz-mini">${xpDiagram(ins, X)}</span>`; }
function qzNoteHead(m){
  const ins = S.ins;
  return `<div class="qz-prompt"><div class="qz-staff">${svgStaff(m, ins.clef)}</div>${QZ.showName || QZ.answered ? `<p class="qz-name">${PCN[m%12]}<span class="o">${oct(m)}</span></p>` : `<p class="qz-name hid">?</p>`}</div>`;
}
function qzScore(){
  return `<div class="qz-score"><span><b>${QZ.right}</b> / ${QZ.total} right</span><span>Streak <b>${QZ.streak}</b></span><span>Best streak <b>${qzBest(S.ins.id)}</b></span>${QZ.missed.length||QZ.reviewing?`<button class="btn" id="qz-review">${QZ.reviewing?'Back to all notes':`Practice the ${QZ.missed.length} I missed`}</button>`:''}</div>`;
}
function qzMark(ok, m){
  QZ.total++; QZ.answered = true;
  if(ok){ QZ.right++; QZ.streak++; qzSaveBest(); if(QZ.reviewing) QZ.missed = QZ.missed.filter(x=>x!==m); }
  else { QZ.streak = 0; if(!QZ.missed.includes(m)) QZ.missed.push(m); }
  try{ playNote(m); }catch(e){}
}
function qzSetName(ins, X){
  const B = ins.brass, c = xpCombo(X);
  if(B.type==='slide'){ const t = [...X.atts]; return `Position ${X.pos}${t.length ? ' + '+(t.length===2?(B.dep?'F + D valves':'both valves'):((B.atts||[]).find(a=>a.tag===t[0])||{}).name) : ''}`; }
  if(B.type==='horn') return `${X.thumb?'T ':''}${c==='0'?'0':c}`;
  return c==='0' ? 'Open' : c;
}
function qzCardBtns(){ return QZ.flipped || QZ.seen ? `<button class="btn" id="qz-flip">${icon('replay')} Flip</button><button class="btn" id="qz-miss">Still learning</button><button class="btn primary" id="qz-got">Got it ${icon('check')}</button><button class="btn" id="qz-hear">${icon('play')} Hear it</button>` : `<button class="btn primary" id="qz-flip">Flip card</button><button class="btn" id="qz-hear">${icon('play')} Hear it</button>`; }
function qzFlip(){
  const c = $('#qz-card'); if(!c) return;
  QZ.flipped = !QZ.flipped; QZ.seen = true;
  c.classList.toggle('flip', QZ.flipped); c.setAttribute('aria-pressed', QZ.flipped);
  c.querySelector('.qz-front').toggleAttribute('aria-hidden', QZ.flipped);
  c.querySelector('.qz-back').toggleAttribute('aria-hidden', !QZ.flipped);
  $('#qz-cardbtns').innerHTML = qzCardBtns();
}
function renderQuiz(){
  const ins = S.ins;
  if(QZ.ins !== ins){ QZ.ins = ins; QZ.right = QZ.total = QZ.streak = 0; QZ.missed = []; QZ.reviewing = false; QZ.q = null; }
  if(!QZ.q) qzNext();
  const box = $('#quiz');
  const keys = sortKeys(MAJOR_KEYS).map(k=>`<option value="${k[0]},${k[1]}">${tonicName(k[0],k[1])} major (written)</option>`).join('');
    let h = `${viewTitle('Quiz')}<div id="qz-tabs" class="subtabs-host"></div><div id="qz-panel"><div class="sc-controls qz-controls">
    <label class="fld"><span>Notes</span><select id="qz-range"><option value="va">${VA[ins.id]?'All-Virginia range':'Full range'}</option><option value="low">Lower 1½ octaves</option><option value="full">Full range</option></select></label>
    <label class="fld"><span>Only notes in</span><select id="qz-key"><option value="all">Any key (all notes)</option>${keys}</select></label>
    <label class="chk"><input type="checkbox" id="qz-name" ${QZ.showName?'checked':''}> Show note names</label>
  </div>`;
  h += qzScore();
  const q = QZ.q;
  if(!q){ box.innerHTML = h + `<p class="empty">No notes match these settings.</p></div>`; qzMountTabs(); qzSync(); return; }
  if(QZ.mode==='build'){
    h += `<div class="qz-wrap"><div class="xp-dg" id="qz-dg">${xpDiagram(ins, QZ.X)}${xpControls(ins, QZ.X, 'qz')}</div>
      <div class="xp-res">${qzNoteHead(q.m)}<p class="qz-ask">${ins.brass ? (ins.brass.type==='slide'?'Set the slide position (and trigger, if needed) for this note, then check.':'Press the valves.') : 'Press the keys for this note on the diagram, then check.'}</p>
      <div class="row">${QZ.answered?`<button class="btn primary" id="qz-next">Next note →</button>`:`<button class="btn primary" id="qz-check">Check</button><button class="btn" id="qz-clear">Clear</button>`}<button class="btn" id="qz-hear">${icon('play')} Hear it</button></div>
      <div class="qz-fb">${QZ.feedback||''}</div></div></div>`;
  } else if(QZ.mode==='choose'){
    const next = QZ.answered?`<div class="row"><button class="btn primary" id="qz-next">Next →</button><button class="btn" id="qz-hear">${icon('play')} Hear it</button></div>`:'';
    if(!ins.brass){
      h += `<div class="qz-wrap"><div class="xp-dg">${svgWW(ins.layout, q.f, ins.exclude)}</div>
        <div class="xp-res"><p class="qz-ask">What note does this fingering play?</p><div class="qz-opts">${q.opts.map(n=>`<button class="qz-opt ${QZ.answered ? (n===q.m?'ok':n===q.pick?'bad':'') : ''}" data-n="${n}" ${QZ.answered?'disabled':''}>${nm(n)}</button>`).join('')}</div>
        <div class="qz-fb">${QZ.feedback||''}</div>${next}</div></div>`;
    } else {
      h += `<div class="qz-wrap one"><div class="xp-res">${qzNoteHead(q.m)}<p class="qz-ask">Which fingering plays this note?</p><div class="qz-opts dg-opts">${q.opts.map((o,i)=>`<button class="qz-opt qz-dopt ${QZ.answered ? (o.ok?'ok':i===q.pick?'bad':'') : ''}" data-i="${i}" ${QZ.answered?'disabled':''}>${qzMini(ins,o.X)}<span>${esc(qzSetName(ins,o.X))}</span></button>`).join('')}</div>
        <div class="qz-fb">${QZ.feedback||''}</div>${next}</div></div>`;
    }
  } else {
    const fs = fingerings(ins, q.m);
    h += `<div class="qz-card ${QZ.flipped?'flip':''}" id="qz-card" tabindex="0" role="button" aria-pressed="${QZ.flipped}" aria-label="Flashcard for ${esc(nm(q.m))}: select to flip">
      <div class="qz-inner">
        <div class="qz-face qz-front" ${QZ.flipped?'aria-hidden="true"':''}>${qzNoteHead(q.m)}<p class="fine">Think of the fingering, then tap the card to flip it.</p></div>
        <div class="qz-face qz-back" ${QZ.flipped?'':'aria-hidden="true"'}>${qzNoteHead(q.m)}${ins.brass ? brassCard(fs[0], ins, true) : wwCard(fs[0], ins, true)}${fs.length>1?`<p class="fine">${fs.length-1} alternate fingering${fs.length>2?'s':''} on the note page.</p>`:''}</div>
      </div>
    </div>
    <div class="row qz-cardbtns" id="qz-cardbtns">${qzCardBtns()}</div>`;
  }
  box.innerHTML = h + `</div>`;
  qzMountTabs();
  qzSync();
}
// The mode labels differ by family: brass picks a fingering, woodwinds name a note
function qzMountTabs(){
  const chooseLabel = S.ins.brass ? 'Pick the fingering' : 'Name the note';
  renderSubtabs($('#qz-tabs'), [{id:'build', label:'Build the fingering'}, {id:'choose', label:chooseLabel}, {id:'cards', label:'Flashcards'}], QZ.mode, id => { QZ.mode = id; saveSub('quiz', id); QZ.q = null; renderQuiz(); }, 'Quiz mode', 'qz-panel');
}
function qzSync(){
  const ins = S.ins;
  $('#qz-range').value = QZ.range; $('#qz-key').value = QZ.key;
  xpMakeInteractive($('#qz-dg') || document.createElement('div'));
  document.querySelectorAll('#qz-dg svg [data-k]').forEach(g => { g.setAttribute('tabindex','0'); g.setAttribute('role','button'); g.setAttribute('aria-pressed', g.classList.contains('on')); });
  setHash(ins.id+'-quiz'); store.set({ins:ins.id});
}
function qzCheckBuild(){
  const ins = S.ins, m = QZ.q.m, plays = qzPlays(ins, QZ.X), ok = plays.includes(m);
  let fb;
  if(ok){
    let how = 'standard';
    if(ins.brass){ const o = xpBrassNotes(ins, QZ.X).notes.find(o=>o.m===m); how = o.t==='usual' ? 'standard' : o.t==='alternate' ? 'alternate' : 'unusual'; }
    else { const e = (xpIndex(ins).map.get(xpCanon(QZ.X.keys))||[]).find(e=>e.m===m); how = e && e.std ? 'standard' : 'alternate'; }
    fb = `<p class="good">${icon('check')} Correct${how!=='standard'?` — that's an ${how} fingering for ${nm(m)}`:''}.</p>`;
  } else {
    const what = !plays.length ? `That combination doesn't play a standard note.` : ins.brass ? `That setting plays ${plays.map(nm).join(', ')}, not ${nm(m)}.` : `That fingering plays ${plays.map(nm).join(' or ')}.`;
    const f = fingerings(ins, m)[0];
    fb = `<p class="bad">✗ ${what}</p><p class="fine">The standard fingering for ${nm(m)}:</p>${ins.brass ? brassCard(f, ins) : wwCard(f, ins)}`;
  }
  qzMark(ok, m); QZ.feedback = fb; renderQuiz();
}
function initQuiz(){
  { const sm = savedSub('quiz'); if(['build','choose','cards'].includes(sm)) QZ.mode = sm; }
  const box = $('#quiz');
  box.addEventListener('click', e => {
    const t = e.target;
    const k = t.closest('#qz-dg svg [data-k]'); if(k){ if(!QZ.answered){ xpToggleState(S.ins, QZ.X, k.dataset.k); renderQuiz(); } return; }
    const p = t.closest('#qz-pos button'); if(p){ if(!QZ.answered){ QZ.X.pos = +p.dataset.p; renderQuiz(); } return; }
    const a = t.closest('#qz-att button'); if(a){ if(!QZ.answered){ QZ.X.atts.has(a.dataset.a) ? QZ.X.atts.delete(a.dataset.a) : QZ.X.atts.add(a.dataset.a); renderQuiz(); } return; }
    if(t.closest('#qz-check')){ qzCheckBuild(); return; }
    if(t.closest('#qz-clear')){ QZ.X = qzNewState(); renderQuiz(); return; }
    if(t.closest('#qz-next')){ qzNext(); renderQuiz(); return; }
    if(t.closest('#qz-hear')){ playNote(QZ.q.m); return; }
    if(t.closest('#qz-review')){ QZ.reviewing = !QZ.reviewing && QZ.missed.length>0; QZ.q = null; renderQuiz(); return; }
    const o = t.closest('.qz-opt'); if(o){
      if(QZ.answered) return;
      const q = QZ.q, ins = S.ins;
      if(o.dataset.n!=null){ q.pick = +o.dataset.n; const ok = q.pick===q.m; qzMark(ok, q.m); QZ.feedback = ok ? `<p class="good">${icon('check')} Correct: ${nm(q.m)}.</p>` : `<p class="bad">✗ That fingering plays ${nm(q.m)}, not ${nm(q.pick)}.</p>`; }
      else { q.pick = +o.dataset.i; const ok = q.opts[q.pick].ok; qzMark(ok, q.m); const pl = xpBrassNotes(ins, q.opts[q.pick].X).notes.map(o=>nm(o.m)); QZ.feedback = ok ? `<p class="good">${icon('check')} Correct.</p>` : `<p class="bad">✗ Not that one: ${esc(qzSetName(ins, q.opts[q.pick].X))} plays ${pl.length?pl.join(', '):'no note in range'}. The green one plays ${nm(q.m)}.</p>`; }
      renderQuiz(); return;
    }
    if(t.closest('#qz-got')){ qzMark(true, QZ.q.m); qzNext(); renderQuiz(); return; }
    if(t.closest('#qz-miss')){ qzMark(false, QZ.q.m); qzNext(); renderQuiz(); return; }
    if(t.closest('#qz-card') || t.closest('#qz-flip')){ if(!t.closest('a,.mini')) qzFlip(); return; }
  });
  box.addEventListener('change', e => {
    if(e.target.id==='qz-range'){ QZ.range = e.target.value; QZ.q = null; renderQuiz(); }
    if(e.target.id==='qz-key'){ QZ.key = e.target.value; QZ.q = null; renderQuiz(); }
    if(e.target.id==='qz-name'){ QZ.showName = e.target.checked; renderQuiz(); }
  });
  box.addEventListener('keydown', e => {
    const k = e.target.closest('#qz-dg svg [data-k]');
    if(k && (e.key==='Enter' || e.key===' ')){ e.preventDefault(); const id = k.dataset.k; if(!QZ.answered){ xpToggleState(S.ins, QZ.X, id); renderQuiz(); } const again = $(`#qz-dg svg [data-k="${CSS.escape(id)}"]`); if(again) again.focus(); return; }
    if(e.target.id==='qz-card' && (e.key==='Enter' || e.key===' ')){ e.preventDefault(); qzFlip(); }
  });
}

const RESTG={"rw": "M370 548H297V465H84V548H12V572H370Z", "rh": "M12.0 382.0H85.0V465.0H298.0V382.0H370.0V358.0H12.0Z", "rq": "M55 208Q55 242 77.5 260.0Q100 278 130 278Q150 278 178 267L65 415Q145 487 145 544Q145 589 91 658H136L264 502Q181 404 181 356Q181 310 259 217L243 194Q203 217 176 217Q140 217 140.0 173.0Q140 129 179 84L165 62Q55 144 55 208Z", "r8": "M136 443Q152 443 175.0 466.5Q198 490 213 511H234L138 166H101L173 426Q126 402 97.0 402.0Q68 402 43.5 422.5Q19 443 19 473Q19 495 35.0 513.5Q51 532 79 532Q106 532 122.0 513.5Q138 495 138 473Q138 458 131 445Q135 443 136 443Z", "r16": "M189 443Q205 443 229.0 467.0Q253 491 265 511H287L138 -23H101L173 237Q126 213 97.0 213.0Q68 213 43.5 233.5Q19 254 19 284Q19 306 35.0 324.5Q51 343 79 343Q106 343 122.0 324.5Q138 306 138 284Q138 269 131 256Q135 254 136 254Q155 254 189 291L226 425Q181 402 149 402Q121 402 96.0 422.0Q71 442 71 472Q71 498 88.5 514.5Q106 531 130 531Q155 531 172.5 514.0Q190 497 190 472Q190 457 184 445Q188 443 189 443Z", "r32": "M240 631Q257 631 280.0 654.0Q303 677 317 699H339L138 -23H101L173 237Q126 213 97.0 213.0Q68 213 43.5 233.5Q19 254 19 284Q19 306 35.0 324.5Q51 343 79 343Q106 343 122.0 324.5Q138 306 138 284Q138 269 131 256Q135 254 136 254Q155 254 189 291L226 425Q181 402 149 402Q121 402 96.0 422.0Q71 442 71 472Q71 498 88.5 514.5Q106 531 130 531Q155 531 172.5 514.0Q190 497 190 472Q190 457 184 445Q188 443 189 443Q208 443 240 478L277 613Q229 590 202 590Q174 590 149.0 610.5Q124 631 124 661Q124 685 140.5 702.5Q157 720 183 720Q208 720 225.0 703.5Q242 687 242 661Q242 646 236 634Q239 631 240 631Z"};

