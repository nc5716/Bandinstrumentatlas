/* ===== Audition drill, checklist, play-along and shareable scale links ===== */
const DR = { cur:null, t0:0, timer:null, skip:true };
const PROG_LBL = ['Not started','Working on it','Mastered'];
const progKey = k => k==='chrom' ? 'chrom' : keyTxt(k[0],k[1]);
function progGet(id){ return ((store.get().prog||{})[id]) || {}; }
function progSet(id, k, v){ const all = store.get().prog || {}; const p = all[id] || {}; p[progKey(k)] = v; all[id] = p; store.set({prog:all}); }
const vaItems = () => VA_KEYS.map(k=>k).concat(['chrom']);
function vaItemName(ins, k){
  if(k==='chrom'){ const R = VA[ins.id]; return `Chromatic, ${nm(R.chrom[0])}–${nm(R.chrom[1])}`; }
  const o = vaOctaves(ins.id, k[0], k[1]);
  return `${tonicName(k[0],k[1])} major, ${o} octave${o>1?'s':''}`;
}
function drillSet(k){
  if(k==='chrom'){ SC.vaChrom = true; } else { SC.vaChrom = false; SC.vaKey = k; }
  DR.cur = k;
}
function drillPick(){
  const ins = S.ins, p = progGet(ins.id);
  let items = vaItems();
  if(DR.skip){ const left = items.filter(k => (p[progKey(k)]||0) < 2); if(left.length) items = left; }
  if(DR.cur && items.length > 1) items = items.filter(k => progKey(k) !== progKey(DR.cur));
  drillSet(pick(items));
  DR.t0 = performance.now();
  clearInterval(DR.timer); DR.timer = setInterval(drillClock, 250);
}
function drillClock(){
  const el = $('#dr-clock'); if(!el){ clearInterval(DR.timer); return; }
  const s = Math.floor((performance.now()-DR.t0)/1000);
  el.textContent = `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
}
function renderDrill(){
  const ins = S.ins, box = $('#drill'), R = VA[ins.id];
  if(!R){ box.innerHTML = `<div class="panel"><p class="empty">${esc(ins.name)} isn't part of the All-Virginia wind audition requirements, so there's no audition drill for it. Use Scale practice instead.</p></div>`; return; }
  if(!DR.cur) drillPick();
  const k = DR.cur, p = progGet(ins.id), st = p[progKey(k)]||0, done = vaItems().filter(x => (p[progKey(x)]||0)===2).length;
  const tempo = k==='chrom' ? `quarter = ${R.ct}, sixteenth notes` : 'quarter = 100: quarter-note tonic, then eighth notes';
  box.innerHTML = `<div class="panel drill-card">
    <div class="drill-top"><p class="eyebrow">Your scale</p><p class="drill-clock" id="dr-clock" aria-label="Time since this scale was called">0:00</p></div>
    <p class="drill-name">${esc(vaItemName(ins, k))}</p>
    <p class="nsub">Written key, as the judges call it${ins.tr && k!=='chrom' ? ` (sounds concert ${tonicName(...concertTonic(k[0],k[1],ins,false))} major)`:''}. ${tempo}${k==='chrom' ? '; slur up, tongue down' : '; legato tongue up and down'}.</p>
    <div class="row"><button class="btn primary" id="dr-good">Nailed it ${icon('check')}</button><button class="btn" id="dr-work">Needs work</button><button class="btn" id="dr-next">Skip → another scale</button></div>
    <div class="row drill-foot"><span class="pill st${st}">${PROG_LBL[st]}</span><span class="fine">${done} of ${vaItems().length} mastered on ${esc(ins.name)}</span><label class="chk"><input type="checkbox" id="dr-skip" ${DR.skip?'checked':''}> Skip scales I've mastered</label></div>
  </div>`;
  drillClock();
}
function renderChecklist(){
  const ins = S.ins, box = $('#sc-checklist'), R = VA[ins.id];
  if(!R){ box.innerHTML = `<div class="panel"><p class="empty">${esc(ins.name)} isn't part of the All-Virginia wind audition requirements.</p></div>`; return; }
  const p = progGet(ins.id), items = vaItems(), done = items.filter(k => (p[progKey(k)]||0)===2).length, work = items.filter(k => (p[progKey(k)]||0)===1).length;
  box.innerHTML = `<div class="panel">
    <div class="panel-h"><h3>All-Virginia checklist</h3><span class="ct keep">${esc(ins.name)} · saved in this browser</span></div>
    <div class="prog"><div class="prog-bar"><span style="width:${done/items.length*100}%"></span><span class="w" style="width:${work/items.length*100}%"></span></div><p class="fine"><b>${done}</b> mastered · <b>${work}</b> working on · <b>${items.length-done-work}</b> not started</p></div>
    <div class="ck-grid">${items.map(k => { const st = p[progKey(k)]||0; return `<div class="ck st${st}"><button class="ck-st" data-k="${progKey(k)}" aria-label="${esc(vaItemName(ins,k))}: ${PROG_LBL[st]}. Select to change.">${st===2?icon('check'):st===1?'…':''}</button><div class="ck-txt"><b>${esc(vaItemName(ins,k))}</b><span>${PROG_LBL[st]}</span></div><button class="mini ck-go" data-k="${progKey(k)}">Open</button></div>`; }).join('')}</div>
    <div class="row"><button class="ghost-ico" onclick="window.print()" aria-label="Print checklist" title="Print checklist">${icon('print')}</button><button class="btn" id="ck-reset">Reset ${esc(ins.name)} progress</button></div>
  </div>`;
}
const itemFromKey = s => s==='chrom' ? 'chrom' : VA_KEYS.find(k => keyTxt(k[0],k[1])===s);

/* --- play-along: listen and light up each note as it's played --- */
const PA = { on:false, i:0, timer:null, hold:0, t0:0, seq:null };
async function paStart(){
  if(!SC.notes){ return; }
  if(SC.playing) stopScale();
  try{ await micStart(); }catch(e){ paMsg('Microphone access was blocked. Allow the microphone for this site in your browser settings, then try again.'); return; }
  PA.on = true; PA.i = 0; PA.hold = 0; PA.seq = SC.notes.map(n=>n.m); PA.t0 = 0;
  $('#pa-go').innerHTML = icon('stop') + ' Stop listening';
  document.querySelectorAll('.sc-card.hit,.sn.hit').forEach(e=>e.classList.remove('hit','is-play'));
  paMark(); paMsg(`Listening. Play ${nm(PA.seq[0])} to begin.`);
  PA.timer = setInterval(paTick, 50);
}
function paStop(){
  if(!PA.on) return;
  clearInterval(PA.timer); PA.on = false; micStop();
  const b = $('#pa-go'); if(b) b.innerHTML = icon('mic') + ' Play along';
  document.querySelectorAll('.sc-card.is-play,.sn.is-play').forEach(e=>e.classList.remove('is-play'));
}
function paMsg(t){ const b = $('#pa-bar'); if(b){ b.hidden = false; b.innerHTML = t; } }
function paMark(){
  document.querySelectorAll('.sc-card.is-play,.sn.is-play').forEach(e=>e.classList.remove('is-play'));
  const m = PA.seq[PA.i]; if(m==null) return;
  document.querySelector(`.sc-card[data-n="${m}"]`)?.classList.add('is-play');
  document.querySelector(`.sn[data-i="${PA.i}"]`)?.classList.add('is-play');
}
function paTick(){
  const want = PA.seq[PA.i] + S.ins.tr, f = micPitch();
  if(!f){ PA.hold = 0; return; }
  const got = hzToMidi(f), diff = got - want;
  if(Math.abs(diff) < .45){
    if(++PA.hold >= 3){
      if(!PA.t0) PA.t0 = performance.now();
      document.querySelector(`.sn[data-i="${PA.i}"]`)?.classList.add('hit');
      document.querySelector(`.sc-card[data-n="${PA.seq[PA.i]}"]`)?.classList.add('hit');
      PA.i++; PA.hold = 0;
      if(PA.i >= PA.seq.length){
        const s = ((performance.now()-PA.t0)/1000).toFixed(1);
        paStop(); paMsg(`<b>Scale complete!</b> Every note in ${s} seconds. <button class="mini" id="pa-again">Try again</button>`);
        return;
      }
      paMark();
      paMsg(`<b>${PA.i}</b> of ${PA.seq.length} · next: <b>${nm(PA.seq[PA.i])}</b>`);
    }
  } else {
    PA.hold = 0;
    const near = Math.round(got) - S.ins.tr;
    if(Math.abs(diff) < 1.5) paMsg(`<b>${PA.i}</b> of ${PA.seq.length} · next: <b>${nm(PA.seq[PA.i])}</b> · you're ${diff>0?'sharp':'flat'} (${Math.round(Math.abs(diff)*100)} cents)`);
    else paMsg(`<b>${PA.i}</b> of ${PA.seq.length} · next: <b>${nm(PA.seq[PA.i])}</b> · hearing ${nm(near)}`);
  }
}

/* --- shareable scale links --- */
const keyCode = (L,a) => LETTERS[L] + (a===1?'s':a===-1?'b':'');
function parseKeyCode(s){ const m = /^([A-G])(s|b)?$/.exec(s||''); return m ? [LETTERS.indexOf(m[1]), m[2]==='s'?1:m[2]==='b'?-1:0] : null; }
function scaleHash(){
  const id = S.ins.id;
  if(SC.sub==='list') return id+'-scales-checklist';
  if(SC.sub==='drill') return id+'-scales-drill-'+(DR.cur==null?'':DR.cur==='chrom'?'chrom':keyCode(DR.cur[0],DR.cur[1]));
  return [id,'scales',keyCode(SC.key[0],SC.key[1]),SC.type,SC.octs,SC.basis==='written'?'w':'c'].join('-');
}
function applyScaleArgs(a){
  if(!a || !a.length) return;
  if(a[0]==='checklist'){ SC.sub = 'list'; return; }
  if(a[0]==='drill'){ SC.sub = 'drill'; const k = a[1]==='chrom' ? 'chrom' : parseKeyCode(a[1]); if(k){ drillSet(k); DR.t0 = performance.now(); clearInterval(DR.timer); DR.timer = setInterval(drillClock, 250); } return; }
  const k = parseKeyCode(a[0]);
  SC.sub = 'practice';
  if(k) SC.key = k;
  if(SCALE_TYPES[a[1]]) SC.type = a[1];
  if([1,2,3].includes(+a[2])) SC.octs = +a[2];
  if(a[3]) SC.basis = a[3]==='w' ? 'written' : 'concert';
  SC.start = null;
}

function scPick(id){ if(SC.sub===id) return; stopScale(); paStop(); SC.sub = id; saveSub('scale', id); if(id==='drill' && !DR.cur) drillPick(); markPush(); renderScale(); }
function initDrill(){
  $('#pa-go').onclick = () => PA.on ? paStop() : paStart();
  $('#sc-share').onclick = async () => {
    const url = location.href.split('#')[0] + '#' + scaleHash(), b = $('#sc-share');
    try{ await navigator.clipboard.writeText(url); b.innerHTML = icon('check'); b.title = 'Link copied'; b.setAttribute('aria-label', 'Link copied'); }
    catch(e){ prompt('Copy this link:', url); }
    setTimeout(()=>{ b.innerHTML = icon('link'); b.title = 'Copy link'; b.setAttribute('aria-label', 'Copy link'); }, 1800);
  };
  $('#scales').addEventListener('click', e => {
    const t = e.target;
    if(t.closest('#pa-again')){ paStart(); return; }
    if(t.closest('#dr-good')){ progSet(S.ins.id, DR.cur, 2); stopScale(); drillPick(); renderScale(); return; }
    if(t.closest('#dr-work')){ progSet(S.ins.id, DR.cur, 1); stopScale(); drillPick(); renderScale(); return; }
    if(t.closest('#dr-next')){ stopScale(); drillPick(); renderScale(); return; }
    const st = t.closest('.ck-st'); if(st){ const k = itemFromKey(st.dataset.k), cur = progGet(S.ins.id)[st.dataset.k]||0; progSet(S.ins.id, k, (cur+1)%3); renderChecklist(); return; }
    const go = t.closest('.ck-go'); if(go){ const k = itemFromKey(go.dataset.k); SC.sub = 'drill'; saveSub('scale', 'drill'); drillSet(k); DR.t0 = performance.now(); clearInterval(DR.timer); DR.timer = setInterval(drillClock, 250); markPush(); renderScale(); return; }
    if(t.closest('#ck-reset')){ const all = store.get().prog||{}; delete all[S.ins.id]; store.set({prog:all}); renderChecklist(); return; }
  });
  $('#scales').addEventListener('change', e => { if(e.target.id==='dr-skip'){ DR.skip = e.target.checked; } });
}

