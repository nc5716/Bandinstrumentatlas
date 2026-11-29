/* ===== Rendering ===== */
function famIcon(ins){ return ins.key; }
function renderSidebar(){
  let h = '';
  for(const fam of ['Woodwinds','Brass']){
    h += `<optgroup label="${fam}">`;
    for(const ins of INSTRUMENTS.filter(i=>i.fam===fam && !i.variantOf))
      h += `<option value="${ins.id}" ${!S.perc && (S.ins===ins || S.ins.variantOf===ins.id)?'selected':''}>${esc(ins.name)}${ins.key!=='C' && !ins.name.includes(ins.key) && !ins.name.includes('in F')?' ('+ins.key+')':''}</option>`;
    h += `</optgroup>`;
  }
  h += `<optgroup label="Percussion"><option value="percussion" ${S.perc?'selected':''}>Percussion</option></optgroup>`;
  $('#inst-sel').innerHTML = h;
}
function transText(ins){
  if(!ins.tr) return 'Concert pitch';
  const iv = {12:'an octave higher', 3:'a minor 3rd higher', '-26':'two octaves + a major 2nd lower', '-2':'a major 2nd lower', '-7':'a perfect 5th lower', '-9':'a major 6th lower', '-14':'a major 9th lower', '-21':'an octave + major 6th lower', '-5':'a perfect 4th lower', '-12':'an octave lower'}[ins.tr];
  return 'Sounds '+iv+' than written';
}
function renderInst(){
  const ins = S.ins;
  $('#inst-name').textContent = ins.name;
  const trTxt = transText(ins);
  $('#inst-meta').textContent = [ins.key==='C' ? 'C instrument' : ins.key+' instrument', ins.tr ? trTxt[0].toLowerCase()+trTxt.slice(1) : 'concert pitch', (ins.tr?'written ':'')+nm(ins.min)+'–'+nm(ins.max), ins.clef+' clef'].join(' · ');
  { const c = $('#ih-meta-copy'); if(c) c.textContent = $('#inst-meta').textContent; }
  const base = ins.variantOf || ins.id, group = INSTRUMENTS.filter(i => i.id===base || i.variantOf===base);
  $('#inst-var').innerHTML = group.length > 1 ? `<span class="seg var-seg" role="group" aria-label="Instrument version">${group.map(i=>`<button class="var-b ${i===ins?'is-on':''}" data-id="${i.id}" aria-pressed="${i===ins}">${esc(i.vlabel||i.name)}</button>`).join('')}</span>` : '';
  $('#inst-blurb').textContent = ins.blurb;
  const pkey = ins.brass ? ins.diagram : ins.layout;
  $('#persp').innerHTML = `<strong>Player's view.</strong> ${esc(PERSPECTIVE[pkey==='valves'?(ins.brass.vert?'valves':'valvesSide'):pkey])}`;
  let st = '';
  for(let m=ins.min; m<=ins.max; m++){
    const has = fingerings(ins, m).length > 0, blk = [1,3,6,8,10].includes(m%12);
    st += `<button class="nk ${blk?'blk':''} ${m===S.note?'is-on':''} ${m%12===0?'cc':''}" data-n="${m}" ${has?'':'disabled'} aria-label="${nm(m)}${enh(m)?' / '+enh(m):''}" aria-pressed="${m===S.note}"><span class="nk-n">${PCN[m%12]}</span><span class="nk-o">${oct(m)}</span></button>`;
  }
  $('#strip').innerHTML = st;
}
function scrollStrip(){
  const wrap = $('#strip'), b = wrap.querySelector('.is-on');
  if(b) wrap.scrollLeft = b.offsetLeft - wrap.clientWidth/2 + b.clientWidth/2;
}
function brassCard(o, ins, big){
  let title, meta = [], dg;
  if(ins.brass.type==='slide'){
    title = o.att ? `${o.attTag==='T'?'T':o.attTag}${o.pos}` : `${o.pos}`;
    meta.push(o.att ? `Position ${o.pos} with ${o.attName}` : `Position ${o.pos}`);
    dg = svgSlide(o);
  } else if(ins.brass.type==='horn'){
    title = (o.side==='B♭'?'T ':'')+(o.c==='0'?'0':o.c);
    meta.push(o.single ? 'F horn' : o.side==='B♭' ? 'B♭ side (thumb down)' : 'F side (thumb up)');
    dg = svgHorn(o);
  } else {
    title = o.c==='0' ? '0' : o.c;
    meta.push(o.c==='0' ? 'Open' : 'Valves '+o.c);
    dg = svgValves(o, ins);
  }
  meta.push(`Partial ${o.p} · ${PTEND[o.p]}`);
  return `<article class="fcard ${big?'big':''}">${dg}<div class="fc-body"><div class="fc-title mono">${esc(title)}</div><div class="fc-meta">${meta.map(esc).join('<br>')}</div>${o.note?`<p class="fc-note">${esc(o.note)}</p>`:''}</div></article>`;
}
function wwCard(f, ins, big, extraTitle){
  const L = LAYOUTS[ins.layout], pt = pressText(L, f);
  return `<article class="fcard ww ${big?'big':''} ${LAYOUTS[ins.layout].flute?'horiz':''}">${svgWW(ins.layout, f, ins.exclude)}<div class="fc-body">${extraTitle||''}<p class="fc-press"><span class="lbl">Press</span> ${pt.press.length?esc(pt.press.join(' · ')):'Nothing — all keys open'}</p>${pt.trill.length?`<p class="fc-press trillline"><span class="lbl">Trill</span> ${esc(pt.trill.join(' + '))}</p>`:''}${f.note?`<p class="fc-note">${esc(f.note)}</p>`:''}</div></article>`;
}

function miniBrass(o, ins){
  if(ins.brass.type==='slide') return svgSlide(o, true);
  if(ins.brass.type==='horn') return svgHorn(o);
  return svgValves(o, ins);
}
function brassLabel(o, ins){
  if(ins.brass.type==='slide') return o.att ? (o.attTag==='T'?'T':o.attTag)+o.pos : String(o.pos);
  if(ins.brass.type==='horn') return (o.side==='B♭'?'T ':'')+o.c;
  return o.c;
}
function renderOverview(){
  const ins = S.ins, horiz = !ins.brass && LAYOUTS[ins.layout].flute;
  let h = '';
  for(let m=ins.min; m<=ins.max; m++){
    const fs = fingerings(ins, m);
    if(!fs.length) continue;
    const f = fs[0], alts = fs.length-1;
    const trills = ins.brass ? 0 : PARSED[ins.id].trills.filter(t=>t.lo===m).length;
    const dg = ins.brass ? miniBrass(f, ins) : svgWW(ins.layout, f, ins.exclude, true);
    h += `<button class="ov ${m%12===0?'cc':''} ${m===S.note?'is-on':''}" data-n="${m}" aria-label="${esc(nm(m))}: open fingering details">
      <span class="ov-top"><span class="ov-n">${PCN[m%12]}<small>${oct(m)}</small></span>${enh(m)?`<span class="ov-e">${enh(m)}</span>`:''}</span>
      ${ins.brass?`<span class="ov-f mono">${esc(brassLabel(f, ins))}</span>`:''}
      <span class="ov-dg">${dg}</span>
      <span class="ov-meta">${ins.tr?`sounds ${nm(m+ins.tr)}`:'&nbsp;'}</span>
      <span class="ov-badges">${alts?`<span class="bdg">+${alts} alt</span>`:''}${trills?`<span class="bdg tr">${trills} trill${trills>1?'s':''}</span>`:''}</span>
    </button>`;
  }
  const g = $('#ov-grid');
  g.className = 'ov-grid ' + (horiz ? 'ov-h' : !ins.brass ? 'ov-v' : ins.brass.type==='slide' ? 'ov-s' : ins.brass.type==='horn' ? 'ov-hv' : !ins.brass.vert ? 'ov-b' : 'ov-vb');
  g.innerHTML = h;
  setHash(ins.id+'-range');
  store.set({ins:ins.id});
  $('#ov-title').textContent = `${ins.name}: every note, ${nm(ins.min)} to ${nm(ins.max)}`;
}
const VIEWS = {
  home:{sec:'#home'}, note:{sec:'#note'}, range:{sec:'#overview', h:'range'}, scale:{sec:'#scales', h:'scales'},
  explore:{sec:'#explore', h:'explore'}, quiz:{sec:'#quiz', h:'quiz'}, tools:{sec:'#tools', h:'tools'}, learn:{sec:'#learn', h:'learn'},
  about:{sec:'#about', h:'about'} // the instrument page: not a tab
};
// Views without a current-note bar (no piano strip, note readout or instrument header)
const noteless = v => v==='home' || v==='about';
const HASHV = Object.fromEntries(Object.entries(VIEWS).filter(([k,v])=>v.h).map(([k,v])=>[v.h,k]));
function renderView(fresh){
  const v = S.view;
  if(v!=='scale') S.hargs = null;
  if(v==='range') renderOverview();
  else if(v==='scale'){ if(fresh){ SC.start = null; if(SC.playing) stopScale(); } if(S.hargs){ applyScaleArgs(S.hargs); } renderScale(); }
  else if(v==='explore') renderExplore();
  else if(v==='quiz') renderQuiz(fresh);
  else if(v==='tools') renderTools();
  else if(v==='learn') renderLearn();
  else if(v==='home') renderHome();
  else if(v==='about') renderAbout();
  else { renderNote(); requestAnimationFrame(scrollStrip); }
}
function setView(v){
  const prev = S.view;
  if(v!=='scale' && typeof stopScale==='function' && SC.playing) stopScale();
  if(prev!==v && typeof leaveView==='function') leaveView(prev, v);
  S.view = v; if(v!=='home') store.set({view:v}); // Home is never saved as the view
  document.querySelectorAll('.vt').forEach(b => { const on = b.dataset.v===v; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  for(const [k,o] of Object.entries(VIEWS)) $(o.sec).hidden = k!==v;
  syncPinned();
  document.querySelector('main > .ihead').hidden = noteless(v);
  document.body.classList.toggle('on-note', v==='note');
  { const i = $('#ih-info'); if(i){ if(v==='note') i.removeAttribute('aria-label'); else i.setAttribute('aria-label', 'Instrument info'); } }
  renderView(prev!==v);
  quietHeadings();
}
function setAcc(a){
  S.acc = a; PCN = SPELL[a]; store.set({acc:a});
  document.querySelectorAll('.acc-b').forEach(b => { const on = b.dataset.a===a; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  if(!S.ins) return;
  renderInst(); updatePinnedNote();
  renderView(false);
  const q = $('#q'); if(q.value.trim() && !$('#results').hidden) renderResults(search(q.value));
}
