/* ===== Percussion: rudiments (Dr. John Wooton's four-tier order, Vic Firth), rhythms, mallets & timpani ===== */
const VF = 'https://ae.vicfirth.com/education/';
// sticking tokens: lowercase prefix = grace notes (l = flam, ll = drag), RR/LL in one token = diddle in one slot,
// ">" accent, "z" buzz, ":n" = slots held (default 1). g = slots per beat.
const RUDS = [
  {n:'Single Stroke Roll', cat:'Roll', tier:1, g:4, s:'R L R L R L R L', u:'40-essential-rudiments/essential-rudiments-single-stroke-roll-2/'},
  {n:'Multiple Bounce Roll', cat:'Roll', tier:1, g:4, s:'Rz Lz Rz Lz Rz Lz Rz Lz', u:'40-essential-rudiments/40-essential-rudiments-multiple-bounce-roll/'},
  {n:'Double Stroke Open Roll', cat:'Roll', tier:1, g:4, s:'R R L L R R L L', u:'40-essential-rudiments-double-stroke-open-roll/'},
  {n:'Single Paradiddle', cat:'Diddle', tier:1, g:4, s:'R> L R R L> R L L', u:'40-essential-rudiments-single-paradiddle/'},
  {n:'Flam', cat:'Flam', tier:1, g:4, s:'lR:2 rL:2 lR:2 rL:2', u:'40-essential-rudiments-flam/'},
  {n:'Drag', cat:'Drag', tier:1, g:4, s:'llR:2 rrL:2 llR:2 rrL:2', u:'40-essential-rudiments-drag/'},
  {n:'Single Stroke Four', cat:'Roll', tier:2, g:6, s:'R L R L>:3 L R L R>:3', u:'40-essential-rudiments/essential-snare-drum-rudiments-02-single-stroke-4/'},
  {n:'Single Stroke Seven', cat:'Roll', tier:2, g:6, s:'R L R L R L R>:6 L R L R L R L>:6', u:'40-essential-rudiments/40-essential-rudiments-single-stroke-7/'},
  {n:'Double Paradiddle', cat:'Diddle', tier:2, g:6, s:'R> L R L R R L> R L R L L', u:'40-essential-rudiments-double-paradiddle/'},
  {n:'Triple Paradiddle', cat:'Diddle', tier:2, g:4, s:'R> L R L R L R R L> R L R L R L L', u:'40-essential-rudiments-triple-paradiddle/'},
  {n:'Paradiddle-Diddle', cat:'Diddle', tier:2, g:6, s:'R> L R R L L R> L R R L L', u:'40-essential-rudiments-paradiddle-diddle/'},
  {n:'Five Stroke Roll', cat:'Roll', tier:2, g:8, s:'R R L L R>:4 L L R R L>:4', u:'40-essential-rudiments-five-stroke-roll/'},
  {n:'Nine Stroke Roll', cat:'Roll', tier:2, g:8, s:'R R L L R R L L R>:8 L L R R L L R R L>:8', u:'40-essential-rudiments-nine-stroke-roll/'},
  {n:'Seven Stroke Roll', cat:'Roll', tier:2, g:8, s:'L L R R L L R>:2 R R L L R R L>:2', u:'40-essential-rudiments-seven-stroke-roll/'},
  {n:'Flam Tap', cat:'Flam', tier:2, g:4, s:'lR R rL L lR R rL L', u:'40-essential-rudiments-flam-tap/'},
  {n:'Flam Accent', cat:'Flam', tier:2, g:3, s:'lR> L R rL> R L', u:'40-essential-rudiments-flam-accent/'},
  {n:'Lesson 25', cat:'Drag', tier:2, g:4, s:'llR L R>:2 rrL R L>:2', u:'40-essential-rudiments-lesson-25/'},
  {n:'Single Drag Tap', cat:'Drag', tier:2, g:4, s:'llR:2 L>:2 rrL:2 R>:2', u:'40-essential-rudiments-single-drag-tap/'},
  {n:'Thirteen Stroke Roll', cat:'Roll', tier:3, g:8, s:'R R L L R R L L R R L L R>:4 L L R R L L R R L L R R L>:4', u:'40-essential-rudiments-thirteen-stroke-roll/'},
  {n:'Fifteen Stroke Roll', cat:'Roll', tier:3, g:8, s:'R R L L R R L L R R L L R R L>:2 L L R R L L R R L L R R L L R>:2', u:'40-essential-rudiments-fifteen-stroke-roll/'},
  {n:'Seventeen Stroke Roll', cat:'Roll', tier:3, g:8, s:'R R L L R R L L R R L L R R L L R>:8', u:'40-essential-rudiments-seventeen-stroke-roll/'},
  {n:'Six Stroke Roll', cat:'Roll', tier:3, g:8, s:'R>:2 L L R R L>:2 R>:2 L L R R L>:2', u:'40-essential-rudiments-six-stroke-roll/'},
  {n:'Ten Stroke Roll', cat:'Roll', tier:3, g:8, s:'R R L L R R L L R>:4 L>:4 L L R R L L R R L>:4 R>:4', u:'40-essential-rudiments-ten-stroke-roll/'},
  {n:'Eleven Stroke Roll', cat:'Roll', tier:3, g:8, s:'R R L L R R L L R R L>:6 L L R R L L R R L L R>:6', u:'40-essential-rudiments-eleven-stroke-roll/'},
  {n:'Single Dragadiddle', cat:'Drag', tier:3, g:4, s:'llR> L R R rrL> R L L', u:'40-essential-rudiments-single-dragadiddle/'},
  {n:'Drag Paradiddle #1', cat:'Drag', tier:3, g:4, s:'R>:2 llR L R R L>:2 rrL R L L', u:'40-essential-rudiments-drag-paradiddle1/'},
  {n:'Drag Paradiddle #2', cat:'Drag', tier:3, g:4, s:'R>:2 llR>:2 llR L R R L>:2 rrL>:2 rrL R L L', u:'40-essential-rudiments-drag-paradiddle2/'},
  {n:'Single Flammed Mill', cat:'Flam', tier:3, g:4, s:'lR> R L R rL> L R L', u:'40-essential-rudiments-flammed-mill/'},
  {n:'Swiss Army Triplet', cat:'Flam', tier:3, g:3, s:'lR R L lR R L', u:'40-essential-rudiments-swiss-army-triplet/'},
  {n:'Flamacue', cat:'Flam', tier:3, g:4, s:'lR L> R L lR:4 rL R> L R rL:4', u:'40-essential-rudiments-flamacue/'},
  {n:'Triple Stroke Roll', cat:'Roll', tier:4, g:6, s:'R R R L L L R R R L L L', u:'40-essential-rudiments-triple-stroke-roll/'},
  {n:'Flam Paradiddle', cat:'Flam', tier:4, g:4, s:'lR> L R R rL> R L L', u:'40-essential-rudiments-flam-paradiddle/'},
  {n:'Pataflafla', cat:'Flam', tier:4, g:4, s:'lR L R rL lR L R rL', u:'40-essential-rudiments-patafla-fla/'},
  {n:'Double Drag Tap', cat:'Drag', tier:4, g:4, s:'llR llR L>:2 rrL rrL R>:2', u:'40-essential-rudiments-double-drag/'},
  {n:'Flam Paradiddle-Diddle', cat:'Flam', tier:4, g:6, s:'lR L R R L L rL R L L R R', u:'40-essential-rudiments-flam-paradiddle-diddle/'},
  {n:'Single Ratamacue', cat:'Drag', tier:4, g:6, s:'llR L R L>:3 rrL R L R>:3', u:'40-essential-rudiments-single-ratamacue/'},
  {n:'Double Ratamacue', cat:'Drag', tier:4, g:6, s:'llR:3 llR L R L>:3 rrL:3 rrL R L R>:3', u:'40-essential-rudiments-double-ratamacue/'},
  {n:'Triple Ratamacue', cat:'Drag', tier:4, g:6, s:'llR:3 llR:3 llR L R L>:3 rrL:3 rrL:3 rrL R L R>:3', u:'40-essential-rudiments-triple-ratamacue/'},
  {n:'Inverted Flam Tap', cat:'Flam', tier:4, g:4, s:'lR L rL R lR L rL R', u:'40-essential-rudiments-inverted-flam-tap/'},
  {n:'Flam Drag', cat:'Flam', tier:4, g:3, s:'lR> LL R rL> RR L', u:'40-essential-rudiments-flam-drag/'},
];
const GRID_NAME = {3:'eighth-note triplets', 4:'sixteenth notes', 6:'sixteenth-note triplets', 8:'thirty-second notes'};
function rudParse(r){
  if(r.ev) return r.ev;
  let t = 0; const ev = [];
  for(const tok of r.s.split(' ')){
    const m = /^([lr]*)([RL]{1,2})(>?)(z?)(?::(\d+))?$/.exec(tok); if(!m) continue;
    const len = m[5] ? +m[5] : 1;
    ev.push({t, len, grace:m[1].toUpperCase(), hand:m[2], acc:!!m[3], buzz:!!m[4]}); t += len;
  }
  r.total = t; return r.ev = ev;
}
function stickHtml(r, ri){
  const ev = rudParse(r);
  return `<div class="stk">${ev.map((e,i) => {
    const newBeat = i>0 && Math.floor(e.t/r.g) !== Math.floor(ev[i-1].t/r.g);
    return `${newBeat?'<span class="stk-bar"></span>':''}<span class="stk-n ${e.hand[0]==='R'?'hr':'hl'} ${e.acc?'ac':''}" data-r="${ri}" data-i="${i}"><span class="stk-a">${e.acc?'>':''}</span><span class="stk-m">${e.grace?`<small>${e.grace}</small>`:''}${e.hand.length>1?`<u>${e.hand}</u>`:e.hand}${e.buzz?'<sup>z</sup>':''}</span></span>`;
  }).join('')}</div>`;
}
/* --- percussion reference --- */
const MALLETS = [
  {n:'Orchestra bells (glockenspiel)', w:'G3–C6', s:'two octaves higher than written', tip:'Use hard plastic or brass mallets; let notes ring unless marked.'},
  {n:'Xylophone', w:'F3–C7 (3½ octaves)', s:'an octave higher than written', tip:'Hard rubber or plastic mallets; strike the center of the bar.'},
  {n:'Marimba', w:'A2–C7 (4.3 octaves) or C2–C7 (5 octaves)', s:'as written', tip:'Yarn mallets; roll long notes, since the bars don\'t sustain.'},
  {n:'Vibraphone', w:'F3–F6', s:'as written', tip:'Yarn mallets; the pedal controls sustain, like a piano\'s damper pedal.'},
  {n:'Chimes (tubular bells)', w:'C4–F5', s:'as written', tip:'Strike the top cap with a rawhide or plastic hammer.'},
];
const TIMP = [ {s:'32"', lo:'D2', hi:'A2'}, {s:'29"', lo:'F2', hi:'C3'}, {s:'26"', lo:'Bb2', hi:'F3'}, {s:'23"', lo:'D3', hi:'A3'}, {s:'20"', lo:'F3', hi:'C4'} ];
function renderPerc(){
  const sel = LN.timp ?? n_('F2');
  let opts = ''; for(let m=n_('D2'); m<=n_('C4'); m++) opts += `<option value="${m}" ${m===sel?'selected':''}>${nm(m)}</option>`;
  const fits = TIMP.filter(t => sel>=n_(t.lo) && sel<=n_(t.hi));
  return `<div class="panel"><div class="panel-h"><h3>Mallet percussion ranges</h3>${helpBtn('Typical ranges; instruments vary by maker.')}</div>
    <div class="tt-wrap"><table class="tt"><thead><tr><th>Instrument</th><th>Written range</th><th>Sounds</th><th>Tip</th></tr></thead><tbody>${MALLETS.map(m=>`<tr><td><b>${esc(m.n)}</b></td><td class="big">${esc(m.w)}</td><td>${esc(m.s)}</td><td>${esc(m.tip)}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="panel"><div class="panel-h"><h3>Timpani ranges &amp; tuning</h3>${helpBtn('Common ranges for a five-drum set; these vary by maker.')}</div>
    <div class="timp">${TIMP.map(t=>{ const on = fits.includes(t), sz = 40 + (+t.s.replace('"',''))*2; return `<div class="drum ${on?'on':''}"><div class="dr-c" style="width:${sz}px;height:${sz}px"><b>${t.s}</b></div><span>${nm(n_(t.lo))}–${nm(n_(t.hi))}</span></div>`; }).join('')}</div>
    <div class="row"><label class="fld"><span>Tune to</span><select id="tp-note">${opts}</select></label><button class="btn primary" id="tp-hear">${icon('play')} Reference pitch</button><p class="nsub" style="align-self:center">${fits.length ? `Use the ${fits.map(t=>t.s).join(' or ')} drum${fits.length>1?'s':''}. Drums usually sound best in the middle of their range.` : 'No standard drum covers that note.'}</p></div>
    <p class="fine">Hum the reference pitch, tap the head lightly 3–4 inches from the edge, and move the pedal until the drum matches.</p></div>`;
}

/* --- rudiment playback --- */
const PC = { sub:'rudiments', bpm:70, filter:'all', loop:true, play:null };
function rudStop(){
  if(!PC.play) return;
  PC.play.timers.forEach(clearTimeout);
  const bus = PC.play.bus; try{ bus.gain.setValueAtTime(0, AC.currentTime); }catch(e){} setTimeout(()=>{ try{ bus.disconnect(); }catch(e){} }, 60);
  document.querySelectorAll('.rn.on').forEach(e=>e.classList.remove('on'));
  document.querySelectorAll('.rud-play.is-on').forEach(b=>{ b.classList.remove('is-on'); b.innerHTML = icon('play') + ' Play'; });
  PC.play = null;
}
function hitAt(t, vel, out){
  const ac = AC, n = ac.createBufferSource(), hp = ac.createBiquadFilter(), g = ac.createGain();
  n.buffer = noiseBuf(); hp.type = 'highpass'; hp.frequency.value = 1400;
  g.gain.setValueAtTime(.6*vel, t); g.gain.exponentialRampToValueAtTime(.001, t + .12);
  n.connect(hp); hp.connect(g); g.connect(out); n.start(t, Math.random()*.5); n.stop(t+.14);
  const o = ac.createOscillator(), og = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(230, t); o.frequency.exponentialRampToValueAtTime(150, t+.05);
  og.gain.setValueAtTime(.35*vel, t); og.gain.exponentialRampToValueAtTime(.001, t+.08);
  o.connect(og); og.connect(out); o.start(t); o.stop(t+.09);
}
function rudPlay(ri){
  rudStop();
  const r = RUDS[ri], ev = rudParse(r), ac = ctx(), bus = ac.createGain(); bus.connect(ac.destination);
  const slot = 60/PC.bpm/r.g, reps = PC.loop ? 4 : 1, barLen = r.total*slot, t0 = ac.currentTime + .15, timers = [];
  for(let k=0;k<reps;k++) ev.forEach((e,i) => {
    const t = t0 + k*barLen + e.t*slot, vel = e.acc ? 1 : .55;
    if(e.grace) [...e.grace].forEach((h,j,arr) => hitAt(t - (arr.length - j)*Math.min(.035, slot*.4), .22, bus));
    if(e.buzz){ for(let b=0;b<5;b++) hitAt(t + b*Math.min(.022, slot/5), .35*(1-b*.13), bus); }
    else if(e.hand.length===2){ hitAt(t, vel, bus); hitAt(t + slot*e.len/2, vel*.85, bus); }
    else hitAt(t, vel, bus);
    timers.push(setTimeout(()=>{ document.querySelectorAll('.rn.on').forEach(x=>x.classList.remove('on')); document.querySelectorAll(`.rn[data-r="${ri}"][data-i="${i}"]`).forEach(x=>x.classList.add('on')); }, (t - ac.currentTime)*1000));
  });
  for(let b=0;b<Math.round(r.total/r.g)*reps;b++) click(t0 + b*60/PC.bpm, false, true);
  timers.push(setTimeout(rudStop, (.15 + reps*barLen + .3)*1000));
  PC.play = {bus, timers, ri};
  const btn = document.querySelector(`.rud-play[data-r="${ri}"]`); if(btn){ btn.classList.add('is-on'); btn.innerHTML = icon('stop') + ' Stop'; }
}
function rudimentsHtml(){
  const cats = ['all','Roll','Diddle','Flam','Drag'];
  const list = RUDS.map((r,i)=>({r,i})).filter(x => PC.filter==='all' || x.r.cat===PC.filter);
  let h = `<p class="ln-p">The 40 PAS International Drum Rudiments in <b>Dr. John Wooton's four-tier learning sequence</b>, as presented on Vic Firth's <a href="${VF}40-essential-rudiments/" target="_blank" rel="noopener">40 Essential Rudiments</a> page. Each card shows the rudiment on a snare staff with the sticking underneath, and plays it on a synthesized snare. Follow the link on any card for Dr. Wooton's video lesson.</p>
  <div class="row rh-opts"><div class="seg" role="group" aria-label="Rudiment family">${cats.map(c=>`<button class="pc-f ${PC.filter===c?'is-on':''}" data-f="${c}" aria-pressed="${PC.filter===c}">${c==='all'?'All 40':c}</button>`).join('')}</div>
  <label class="fld inl"><span>Tempo <b id="pc-bpmv">${PC.bpm}</b> beats/min</span><input id="pc-bpm" type="range" min="40" max="160" value="${PC.bpm}"></label>
  <label class="chk"><input type="checkbox" id="pc-loop" ${PC.loop?'checked':''}> Repeat 4 times</label></div>
  <div class="stk-key fine"><span><b class="stk-k">R</b> right hand</span><span><b class="stk-k hl">L</b> left hand</span><span><b>&gt;</b> accent</span><span>one small slashed note = flam</span><span>two small notes = drag</span><span><b>z</b> on the stem = buzz</span><span>sticking is written under each note</span></div>`;
  for(const tier of [1,2,3,4]){
    const items = list.filter(x=>x.r.tier===tier); if(!items.length) continue;
    h += `<div class="sec-h rh-sec"><h3>Tier ${tier}</h3>${helpBtn(['','Start here.','Building on tier 1.','Longer rolls and drag/flam combinations.','Advanced combinations.'][tier])}</div><div class="rud-grid">`;
    h += items.map(({r,i}) => { const nt = svgRud(r,i); return `<div class="rud-card ${r.wide?'wide':''}" id="rud-${i}"><div class="rh-top"><b>${RUDS.indexOf(r)+1}. ${esc(r.n)}</b><span class="bdg">${r.cat}</span><button class="mini rud-play" data-r="${i}">${icon('play')} Play</button></div><div class="rud-nt">${nt}</div><p class="fine">Pulse: ${GRID_NAME[r.g]}. <a href="${VF}${r.u}" target="_blank" rel="noopener">Dr. Wooton's video lesson on Vic Firth ↗</a></p></div>`; }).join('');
    h += `</div>`;
  }
  h += `<p class="fine" style="margin-top:14px">Playback is a practice guide for sticking and accents; roll rhythms can be interpreted several ways, so compare with Dr. Wooton's lesson on each Vic Firth page. Practice slow–fast–slow: start well under tempo, speed up only while every stroke stays even, then come back down.</p>`;
  return h;
}
function percHtml(){
  let h = `<div class="ihead"><h2 class="pc-title">Percussion</h2><p class="ih-meta">Snare rudiments · rhythm reading · mallet &amp; timpani ranges</p></div>
    <div id="pc-tabs" class="subtabs-host"></div>`;
  h += `<div id="pc-panel">`;
  if(PC.sub==='rudiments') h += rudimentsHtml();
  else if(PC.sub==='rhythms') h += rhythmsHtml(true);
  else h += `<div class="ln-stack">${renderPerc()}</div>`;
  return h + `</div>`;
}
function renderPercPage(){
  $('#perc').innerHTML = percHtml();
  renderSubtabs($('#pc-tabs'), [{id:'rudiments', label:'Rudiments'}, {id:'rhythms', label:'Rhythms'}, {id:'mallets', label:'Mallets & timpani'}], PC.sub, id => { rudStop(); rhStop(); markPush(); showPerc(id); }, 'Percussion topics', 'pc-panel');
}
// noSave: entering from a hash reload or from Home, where the current instrument/view is not a real place to return to.
function showPerc(sub, noSave){
  if(sub && ['rudiments','rhythms','mallets'].includes(sub)) PC.sub = sub;
  if(!S.perc && !noSave && S.ins && S.view!=='home') store.set({lastIns:S.ins.id, lastView:S.view, lastNote:S.note});
  if(!S.perc){ if(typeof leaveView==='function') leaveView(S.view, 'perc'); if(SC.playing) stopScale(); }
  S.perc = true;
  document.querySelector('main > .ihead').hidden = true; document.querySelector('main > .vtabs').hidden = true;
  for(const o of Object.values(VIEWS)) $(o.sec).hidden = true;
  $('#perc').hidden = false; syncPinned();
  renderPercPage(); renderSidebar();
  setHash('percussion-'+PC.sub); store.set({ins:'percussion'});
}
function hidePerc(){
  if(!S.perc) return;
  rudStop(); rhStop();
  S.perc = false; $('#perc').hidden = true;
  document.querySelector('main > .ihead').hidden = false; document.querySelector('main > .vtabs').hidden = false;
  for(const [k,o] of Object.entries(VIEWS)) $(o.sec).hidden = k!==S.view;
  syncPinned(); renderSidebar(); // the instrument select must stop showing Percussion (Home and Back both come through here)
}
function initPerc(){
  const box = $('#perc');
  rhBind(box, () => true);
  box.addEventListener('click', e => {
    const t = e.target;
    const f = t.closest('.pc-f'); if(f){ rudStop(); PC.filter = f.dataset.f; renderPercPage(); return; }
    const p = t.closest('.rud-play'); if(p){ const ri = +p.dataset.r; if(PC.play && PC.play.ri===ri) rudStop(); else rudPlay(ri); return; }
    if(t.closest('#tp-hear')){ try{ tone(LN.timp ?? n_('F2'), 0, 2.5, 'tuba'); }catch(e){} return; }
  });
  box.addEventListener('input', e => { if(e.target.id==='pc-bpm'){ PC.bpm = +e.target.value; $('#pc-bpmv').textContent = PC.bpm; } });
  box.addEventListener('change', e => {
    if(e.target.id==='pc-loop') PC.loop = e.target.checked;
    if(e.target.id==='tp-note'){ LN.timp = +e.target.value; renderPercPage(); }
  });
}

/* --- rudiment notation: one-line snare staff drawn from the sticking data --- */
const REG = {4:[4,0], 3:[2,1], 2:[2,0], 1.5:[4,1], 1:[4,0], .75:[8,1], .5:[8,0], .375:[16,1], .25:[16,0], .125:[32,0], .0625:[64,0]};
function rudNotes(r){
  const ev = rudParse(r), out = [];
  ev.forEach((e,i) => {
    const parts = e.hand.length===2 ? [[e.t, e.len/2, e.hand[0], e.acc, e.grace], [e.t+e.len/2, e.len/2, e.hand[1], false, '']] : [[e.t, e.len, e.hand, e.acc, e.grace]];
    for(const [t,len,h,acc,grace] of parts){
      const d = len/r.g, tup = REG[+d.toFixed(4)] == null || (r.g % 3 === 0 && len % (r.g/2) !== 0 && len*2 % r.g !== 0 && !REG[+d.toFixed(4)]);
      const key = tup ? +(d*1.5).toFixed(4) : +d.toFixed(4), [v, dot] = REG[key] || [16,0];
      out.push({i, t, len, d, h, acc, grace, buzz:e.buzz, v, dot, tup, beat:Math.floor(t/r.g + 1e-6)});
    }
  });
  return out;
}
function svgRud(r, ri){
  const ns = rudNotes(r), ly = 60, stemH = 28, BW = 70;
  let x = 14; const xs = [];
  ns.forEach(n => { x += n.grace ? n.grace.length*8 + 4 : 0; xs.push(x); x += Math.max(17, n.d*BW); });
  const W = x + 18;
  const lvl = n => n.v===8 ? 1 : n.v===16 ? 2 : n.v===32 ? 3 : n.v===64 ? 4 : 0;
  let s = `<svg class="rud-svg" viewBox="0 0 ${W} 104" role="img" aria-label="${esc(r.n)} notation" style="max-width:${W*1.25}px"><line class="rh-l" x1="4" x2="${W-4}" y1="${ly}" y2="${ly}"/>`;
  // repeat sign at the end
  s += `<line class="rh-bar" x1="${W-9}" x2="${W-9}" y1="${ly-12}" y2="${ly+12}"/><rect class="rh-b" x="${W-6}" y="${ly-12}" width="2.6" height="24"/><circle class="rh-dot" cx="${W-14}" cy="${ly-4}" r="1.6"/><circle class="rh-dot" cx="${W-14}" cy="${ly+4}" r="1.6"/>`;
  const groups = []; let cur = null;
  ns.forEach((n,k) => { if(lvl(n)>0){ if(cur && cur.beat===n.beat && cur.last===k-1){ cur.idx.push(k); cur.last = k; } else { cur = {beat:n.beat, idx:[k], last:k}; groups.push(cur); } } else cur = null; });
  const beamed = new Set(groups.filter(g=>g.idx.length>1).flatMap(g=>g.idx));
  ns.forEach((n,k) => {
    const nx = xs[k], sx = nx+5, top = ly-stemH;
    s += `<g class="rn" data-r="${ri}" data-i="${n.i}">`;
    // grace notes: one = flam (slashed eighth), two = drag (beamed sixteenths)
    if(n.grace){
      const gx = n.grace.split('').map((_,j,a) => nx - 8*(a.length-j) - 2), gy = ly - 4, gt = gy - 17;
      gx.forEach(g => { s += `<ellipse class="rh-h" cx="${g}" cy="${gy}" rx="3.3" ry="2.4" transform="rotate(-20 ${g} ${gy})"/><line class="rh-s thin" x1="${g+3}" x2="${g+3}" y1="${gy}" y2="${gt}"/>`; });
      if(gx.length===1) s += `<path class="rh-f" d="M${gx[0]+3} ${gt} c 1 3 6 4 5 9 c -1 -3 -3 -4 -5 -5 z"/><line class="rh-s thin" x1="${gx[0]-1}" x2="${gx[0]+8}" y1="${gt+11}" y2="${gt+4}"/>`;
      else { s += `<rect class="rh-b" x="${gx[0]+2.6}" y="${gt}" width="${gx[gx.length-1]-gx[0]+1}" height="2"/><rect class="rh-b" x="${gx[0]+2.6}" y="${gt+4}" width="${gx[gx.length-1]-gx[0]+1}" height="2"/>`; }
      s += `<text class="rd-g" x="${(gx[0]+gx[gx.length-1])/2}" y="${ly+19}" text-anchor="middle">${n.grace.split('').join('')}</text>`;
    }
    s += `<ellipse class="${n.v<=2?'rh-ho':'rh-h'}" cx="${nx}" cy="${ly}" rx="5.4" ry="3.9" transform="rotate(-20 ${nx} ${ly})"/>`;
    if(n.v>1) s += `<line class="rh-s" x1="${sx}" x2="${sx}" y1="${ly-1}" y2="${top}"/>`;
    if(!beamed.has(k)) for(let q=0;q<lvl(n);q++) s += `<path class="rh-f" d="M${sx} ${top+q*6} C ${sx+1} ${top+q*6+5} ${sx+9} ${top+q*6+8} ${sx+7} ${top+q*6+17} C ${sx+6} ${top+q*6+11} ${sx+3} ${top+q*6+9} ${sx} ${top+q*6+7} Z"/>`;
    if(n.dot) s += `<circle class="rh-dot" cx="${nx+10}" cy="${ly-2}" r="1.6"/>`;
    if(n.buzz) s += `<text class="rd-z" x="${sx}" y="${ly-11}" text-anchor="middle">z</text>`;
    if(n.acc) s += `<path class="rh-art" d="M${nx-3} ${top-14} L${nx+7} ${top-11} L${nx-3} ${top-8}"/>`;
    s += `<text class="rd-h ${n.h==='L'?'l':''}" x="${nx}" y="${ly+19}" text-anchor="middle">${n.h}</text></g>`;
  });
  for(const g of groups.filter(g=>g.idx.length>1)){
    const a = g.idx[0], z = g.idx[g.idx.length-1], y = ly-stemH;
    s += `<rect class="rh-b" x="${xs[a]+4.2}" y="${y-1}" width="${xs[z]-xs[a]+1.6}" height="3.6"/>`;
    for(const L of [2,3,4]) for(let k=0;k<g.idx.length;k++){
      const i = g.idx[k]; if(lvl(ns[i]) < L) continue;
      const nx2 = g.idx[k+1], pv = g.idx[k-1], yy = y - 1 + (L-1)*5.5;
      if(nx2!=null && lvl(ns[nx2])>=L) s += `<rect class="rh-b" x="${xs[i]+4.2}" y="${yy}" width="${xs[nx2]-xs[i]+1.6}" height="3.6"/>`;
      else if(!(pv!=null && lvl(ns[pv])>=L)){ const back = nx2==null || (pv!=null && ns[pv].dot); s += `<rect class="rh-b" x="${back?xs[i]-3.6:xs[i]+4.2}" y="${yy}" width="8" height="3.6"/>`; }
    }
  }
  // tuplet brackets over runs of tuplet notes within a beat
  let k = 0;
  while(k < ns.length){
    if(!ns[k].tup){ k++; continue; }
    let j = k; while(j+1 < ns.length && ns[j+1].tup && ns[j+1].beat===ns[k].beat) j++;
    const cnt = j-k+1, sixes = cnt===6 && ns.slice(k,j+1).every(n=>n.len===ns[k].len) && r.g===6;
    const num = sixes ? 6 : 3, mid = (xs[k]+xs[j])/2 + 5, y = ly - stemH - 22;
    s += `<text class="rh-3" x="${mid}" y="${y+3}" text-anchor="middle">${num}</text>`;
    if(ns.slice(k,j+1).some(n=>!beamed.has(ns.indexOf(n))) ) s += `<path class="rh-br" d="M${xs[k]} ${y+4} V${y} H${mid-6} M${mid+6} ${y} H${xs[j]+6} V${y+4}"/>`;
    k = j+1;
  }
  r.wide = W > 430;
  return s + `</svg>`;
}

