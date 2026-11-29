/* ===== Explore: press keys on a blank diagram and see what (if anything) it plays ===== */
const XP = { ins:null, keys:{}, valves:new Set(), thumb:false, pos:1, atts:new Set() };
const XP_IDX = {};
const xpCanon = keys => Object.keys(keys).filter(k=>keys[k]).sort().map(k=>k+':'+keys[k]).join(',');
function xpIndex(ins){
  if(XP_IDX[ins.id]) return XP_IDX[ins.id];
  const map = new Map(), all = [], states = {};
  const notes = PARSED[ins.id].notes;
  for(const m of Object.keys(notes).map(Number).sort((a,b)=>a-b)){
    notes[m].forEach((f,i) => {
      const e = {m, f, std:i===0};
      const c = xpCanon(f.keys);
      if(!map.has(c)) map.set(c, []);
      map.get(c).push(e); all.push(e);
      for(const [k,v] of Object.entries(f.keys)) (states[k] ||= new Set()).add(v);
    });
  }
  return XP_IDX[ins.id] = {map, all, states};
}
function xpKeyName(ins, id){
  if(/^[LR][123]$/.test(id)) return (id[0]==='L'?'LH ':'RH ')+id[1];
  const k = LAYOUTS[ins.layout].keys.find(k=>k.id===id);
  return k ? shortName(k) : id;
}
function xpReset(X=XP){ X.keys = {}; X.valves = new Set(); X.thumb = false; X.pos = 1; X.atts = new Set(); }
const xpCombo = (X=XP) => X.valves.size ? [...X.valves].sort().join('-') : '0';

/* every pitch a brass setting can produce, with how it's normally used */
function xpBrassNotes(ins, X=XP){
  const B = ins.brass, out = [];
  const tag = (m, match) => { const fs = fingerings(ins, m); const i = fs.findIndex(match); return i===0 ? 'usual' : i>0 ? 'alternate' : 'rare'; };
  if(B.type==='valve' || B.type==='horn'){
    const c = xpCombo(X), combos = B.valves===4 ? V4 : V3, ent = combos.find(x=>x[0]===c);
    if(!ent) return {notes:[], why:`Valves ${c} isn't a fingering on this instrument.`};
    const low = ent[1];
    const sets = B.type==='horn'
      ? (X.thumb && !B.single ? [[41,[2,3,4,5,6,8,9,10,12],'B♭']] : [[36,[2,3,4,5,6,8,9,10,12,15,16],'F']])
      : [[B.fund, B.partials, null]];
    for(const [fund, parts, side] of sets) for(const p of parts){
      const m = fund + OFF[p] - low;
      if(m<ins.min || m>ins.max) continue;
      out.push({m, p, t:tag(m, o => o.c===c && (!side || o.side===side))});
    }
    return {notes:out};
  }
  // slide
  const atts = B.atts || [];
  let att = null, depNote = '';
  if(B.dep){
    if(X.atts.has('F') && X.atts.has('d2')) att = atts.find(a=>a.tag==='D');
    else if(X.atts.has('F')) att = atts.find(a=>a.tag==='F');
    else if(X.atts.has('d2')) depNote = 'The second valve is dependent: it does nothing unless the F valve is down too.';
  }
  else if(X.atts.size===2) att = atts.find(a=>a.tag==='D');
  else if(X.atts.size===1) att = atts.find(a=>a.tag===[...X.atts][0]);
  const low = att ? att.low : 0, maxPos = att ? att.max : 7;
  if(X.pos > maxPos) return {notes:[], att, why:`With the ${att.name} engaged the slide runs out after ${maxPos}th position, so ${X.pos}th position doesn't exist.`};
  const parts = att ? [2,3,4,5,6] : [2,3,4,5,6,7,8,9,10,12];
  if(B.pedal && !att) parts.unshift(1);
  for(const p of parts){
    const m = 34 - low + OFF[p] - (X.pos-1);
    if(m<ins.min || m>ins.max) continue;
    out.push({m, p, t:tag(m, o => o.pos===X.pos && (o.att||0)===low)});
  }
  return {notes:out, att, depNote};
}

function xpDiagram(ins, X=XP){
  if(!ins.brass) return svgWW(ins.layout, {keys:X.keys, trill:new Set()}, ins.exclude);
  const B = ins.brass;
  if(B.type==='horn') return svgHorn({c:xpCombo(X), side:X.thumb&&!B.single?'B♭':'F', single:!!B.single});
  if(B.type==='valve') return svgValves({c:xpCombo(X)}, ins);
  const r = xpBrassNotes(ins, X), att = r.att;
  const pos = Math.min(X.pos, att ? att.max : 7);
  return svgSlide({pos, att:att?att.low:0, attName:att&&att.name, attTag:att&&att.tag});
}
function xpControls(ins, X=XP, pre='xp'){
  const B = ins.brass;
  if(!B || B.type!=='slide') return '';
  let h = `<div class="fld"><span>Slide position</span><div class="seg" id="${pre}-pos">${[1,2,3,4,5,6,7].map(p=>`<button data-p="${p}" class="${p===X.pos?'is-on':''}" aria-pressed="${p===X.pos}">${p}</button>`).join('')}</div></div>`;
  const trig = B.dep ? [{tag:'F', name:'F valve'}, {tag:'d2', name:'D valve (needs F)'}] : (B.atts||[]).filter(a=>a.tag!=='D');
  if(trig.length) h += `<div class="fld"><span>${trig.length>1?'Valves (thumb)':'Trigger (thumb)'}</span><div class="seg" id="${pre}-att">${trig.map(a=>{ const on = X.atts.has(a.tag); return `<button data-a="${a.tag}" class="${on?'is-on':''}" aria-pressed="${on}">${esc(a.name)}</button>`; }).join('')}</div></div>`;
  return `<div class="xp-ctl">${h}</div>`;
}
function xpNoteLine(ins, m){ return `${nm(m)}${enh(m)?` <span class="xp-enh">/ ${enh(m)}</span>`:''}`; }

function xpResultWW(ins){
  const idx = xpIndex(ins), c = xpCanon(XP.keys), hits = idx.map.get(c) || [];
  const pt = pressText(LAYOUTS[ins.layout], {keys:XP.keys, trill:new Set()});
  let h = `<p class="fc-press"><span class="lbl">Pressed</span> ${pt.press.length?esc(pt.press.join(' · ')):'Nothing — all keys open'}</p>`;
  if(hits.length){
    const uniq = [...new Map(hits.map(e=>[e.m,e])).values()];
    h += `<div class="xp-hit"><p class="xp-k">This fingering plays</p>`;
    h += uniq.map((e,i)=>`<div class="xp-note"><div class="xp-staff">${svgStaff(e.m, ins.clef)}</div><div><p class="xp-nm">${xpNoteLine(ins,e.m)}</p><p class="nsub">${hits.some(x=>x.m===e.m&&x.std)?'Standard fingering':'Alternate fingering'}${ins.tr?` · sounds ${nm(e.m+ins.tr)} concert`:''}</p><div class="nbtns"><button class="btn primary xp-play" data-n="${e.m}">${icon('play')} Hear it</button><button class="btn xp-go" data-n="${e.m}">Open note →</button></div></div></div>`).join('');
    if(uniq.length>1) h += `<p class="fc-note">Same fingering, different notes: you choose between them with air speed and embouchure${ins.layout==='flute'||ins.layout==='piccolo'?' (overblowing)':''}.</p>`;
    h += `</div>`;
    return h;
  }
  if(!Object.keys(XP.keys).length && !idx.map.has('')){
    h += `<div class="xp-miss"><p class="xp-k">Nothing pressed</p><p>All keys open isn't a standard fingering on the ${esc(ins.name)}.</p></div>`;
  } else {
    h += `<div class="xp-miss"><p class="xp-k">No standard note</p><p>This combination wouldn't normally sound a usable note on the ${esc(ins.name)}. It isn't a standard or alternate fingering in our charts.</p></div>`;
  }
  // nearest fingerings, one or two changes away
  const cur = XP.keys, near = [];
  for(const e of idx.all){
    const ids = new Set([...Object.keys(cur), ...Object.keys(e.f.keys)]), diff = [];
    for(const id of ids) if((cur[id]||'') !== (e.f.keys[id]||'')) diff.push(id);
    if(diff.length && diff.length<=2) near.push({e, diff});
  }
  near.sort((a,b)=>a.diff.length-b.diff.length || b.e.std-a.e.std || a.e.m-b.e.m);
  const seen = new Set(), show = near.filter(x=>{ const k = x.e.m+'|'+x.diff.join(); if(seen.has(k)) return false; seen.add(k); return true; }).slice(0,6);
  if(show.length){
    h += `<p class="xp-k" style="margin-top:14px">Close by ${helpBtn(HELP.close, 'About Close by')}</p><ul class="xp-near">` + show.map(({e,diff}) => {
      const steps = diff.map(id => { const from = cur[id]||'', to = e.f.keys[id]||''; const n = xpKeyName(ins,id);
        return !to ? 'lift '+n : to==='c' ? (from?'fully cover ':'press ')+n : (to==='h'?'half-cover ':to==='q'?'cover ¼ of ':'cover ¾ of ')+n; });
      return `<li><button class="xp-apply" data-n="${e.m}" data-i="${idx.all.indexOf(e)}"><span>${esc((s=>s[0].toUpperCase()+s.slice(1))(steps.join(', then ')))}</span> <b>→ ${nm(e.m)}</b>${e.std?'':' <small>(alt)</small>'}</button></li>`;
    }).join('') + `</ul>`;
  }
  return h;
}
function xpResultBrass(ins){
  const B = ins.brass, r = xpBrassNotes(ins);
  let what;
  if(B.type==='slide') what = `Position ${XP.pos}${r.att?` with the ${r.att.name}`:''}`;
  else if(B.type==='horn') what = `${B.single?'F horn':XP.thumb?'Thumb down (B♭ side)':'Thumb up (F side)'}, ${xpCombo()==='0'?'no levers':'levers '+xpCombo()}`;
  else what = xpCombo()==='0' ? 'Open — no valves' : 'Valves '+xpCombo();
  let h = `<p class="fc-press"><span class="lbl">Setting</span> ${esc(what)}</p>`;
  if(r.depNote) h += `<p class="fc-note">${esc(r.depNote)}</p>`;
  if(!r.notes.length){
    return h + `<div class="xp-miss"><p class="xp-k">No note</p><p>${esc(r.why || `No usable note in this instrument's charted range comes from this setting.`)}</p></div>`;
  }
  h += `<p class="fc-note" style="margin:6px 0 10px">On brass, one fingering gives a whole family of notes (the harmonic series). You pick which one with your lips and air. ${tapWord()} a note to hear it.</p><div class="xp-chips">`;
  for(const o of r.notes.slice().reverse()){
    const lab = {usual:'Usual fingering', alternate:'Alternate', rare:'Possible, rarely used'}[o.t];
    h += `<div class="xp-chip ${o.t}"><button class="xp-play" data-n="${o.m}" aria-label="Hear ${esc(nm(o.m))}">${icon('play')}</button><span class="xp-cn">${xpNoteLine(ins,o.m)}</span><span class="xp-cm">Partial ${o.p}${PTEND[o.p]?' · '+PTEND[o.p]:''}</span><span class="bdg ${o.t==='usual'?'':'tr'}">${lab}</span><button class="mini xp-go" data-n="${o.m}">Open</button></div>`;
  }
  return h + `</div>`;
}
// An svg with role=img has presentational children, so keys inside it may not be focusable (axe nested-interactive). Interactive diagrams are a labelled group instead.
function xpMakeInteractive(box){ box.querySelectorAll('svg[role="img"]').forEach(svg => svg.setAttribute('role', 'group')); }
function renderExplore(){
  const ins = S.ins;
  if(XP.ins !== ins){ XP.ins = ins; xpReset(); }
  $('#xp-dg').innerHTML = xpDiagram(ins) + xpControls(ins);
  $('#xp-dg').classList.toggle('horiz', !ins.brass && !!LAYOUTS[ins.layout].flute);
  xpMakeInteractive($('#xp-dg'));
  $('#xp-dg').querySelectorAll('svg [data-k]').forEach(g => { g.setAttribute('tabindex','0'); g.setAttribute('role','button'); g.setAttribute('aria-pressed', g.classList.contains('on')); g.setAttribute('aria-label', g.querySelector('title')?.textContent || g.dataset.k); });
  $('#xp-res').innerHTML = ins.brass ? xpResultBrass(ins) : xpResultWW(ins);
  // starting-point menu
  const opts = [];
  for(let m=ins.min; m<=ins.max; m++) if(fingerings(ins,m).length) opts.push(`<option value="${m}">${nm(m)}</option>`);
  $('#xp-load').innerHTML = `<option value="">Load a note's fingering…</option>` + opts.join('');
  $('#xp-hint').textContent = ins.brass
    ? (ins.brass.type==='slide' ? 'Choose a slide position (and trigger, if your horn has one) to see every note it can play.' : `${tapWord()} the valves to press them down; ${tapWord().toLowerCase()} again to let them up.`)
    : `${tapWord()} a key or tone hole to press it down; ${tapWord().toLowerCase()} again to lift it.` + (Object.values(xpIndex(ins).states).some(s=>s.has('h')) ? ' Tone holes that can be half-covered cycle: covered → half-covered → open.' : '');
  setHash(ins.id+'-explore');
  store.set({ins:ins.id});
}
function xpToggleState(ins, X, id){
  if(ins.brass){
    if(id==='T') X.thumb = !X.thumb;
    else X.valves.has(id) ? X.valves.delete(id) : X.valves.add(id);
  } else {
    const st = xpIndex(ins).states[id] || new Set(['c']);
    const cycle = [''].concat(['c','h','q','t'].filter(s => s==='c' || st.has(s)));
    const nx = cycle[(cycle.indexOf(X.keys[id]||'')+1) % cycle.length];
    if(nx) X.keys[id] = nx; else delete X.keys[id];
  }
}
function xpToggle(id){ xpToggleState(S.ins, XP, id); renderExplore(); }
function xpLoad(m){
  const ins = S.ins, f = fingerings(ins, m)[0]; if(!f) return;
  xpReset();
  if(!ins.brass) XP.keys = {...f.keys};
  else if(ins.brass.type==='slide'){ XP.pos = f.pos; if(f.att){ if(f.attTag==='D') (ins.brass.dep ? ['F','d2'] : (ins.brass.atts||[]).filter(a=>a.tag!=='D').map(a=>a.tag)).forEach(t=>XP.atts.add(t)); else XP.atts.add(f.attTag); } }
  else { if(f.c!=='0') f.c.split('-').forEach(v=>XP.valves.add(v)); XP.thumb = f.side==='B♭'; }
  renderExplore();
}
function initExplore(){
  const box = $('#explore');
  box.addEventListener('click', e => {
    const k = e.target.closest('#xp-dg svg [data-k]'); if(k){ xpToggle(k.dataset.k); return; }
    const p = e.target.closest('#xp-pos button'); if(p){ XP.pos = +p.dataset.p; renderExplore(); return; }
    const a = e.target.closest('#xp-att button'); if(a){ XP.atts.has(a.dataset.a) ? XP.atts.delete(a.dataset.a) : XP.atts.add(a.dataset.a); renderExplore(); return; }
    const pl = e.target.closest('.xp-play'); if(pl){ playNote(+pl.dataset.n); return; }
    const go = e.target.closest('.xp-go'); if(go){ markPush(); S.note = +go.dataset.n; setView('note'); window.scrollTo({top: $('.ihead').offsetTop - 70}); return; }
    const ap = e.target.closest('.xp-apply'); if(ap){ const en = xpIndex(S.ins).all[+ap.dataset.i]; XP.keys = {...en.f.keys}; renderExplore(); return; }
  });
  box.addEventListener('keydown', e => {
    const k = e.target.closest('#xp-dg svg [data-k]');
    if(k && (e.key==='Enter' || e.key===' ')){ e.preventDefault(); const id = k.dataset.k; xpToggle(id); const again = $(`#xp-dg svg [data-k="${CSS.escape(id)}"]`); if(again) again.focus(); }
  });
  $('#xp-clear').onclick = () => { xpReset(); renderExplore(); };
  $('#xp-load').onchange = e => { if(e.target.value) xpLoad(+e.target.value); };
}

