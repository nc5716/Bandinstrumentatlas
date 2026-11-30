/* ===== Instrument page (#<instrument>-about): diagram, key facts, history, care tips =====
   Facts come from INSTRUMENTS; Made of, Section role, History and Care tips from infoFor() (42-instrument-info.js),
   which may hold teacher edits from Firestore, so every string is escaped. */
function aboutFacts(ins){
  const i = infoFor(ins.id), tr = transText(ins);
  const pitch = ins.key==='C' ? 'C instrument, ' + tr[0].toLowerCase() + tr.slice(1) : ins.key + ' instrument, ' + tr[0].toLowerCase() + tr.slice(1);
  return [['Family', ins.fam==='Woodwinds' ? 'Woodwind' : ins.fam], ['Pitch', pitch], ['Written range', nm(ins.min) + ' - ' + nm(ins.max)],
    ['Clef', ins.clef[0].toUpperCase() + ins.clef.slice(1)], ['Made of', i.made], ['Section role', i.role]].filter(([, v]) => v);
}
// Full-size diagram of the first fingering for the current note.
function aboutDiagram(ins, m){
  const f = fingerings(ins, m)[0]; if(!f) return '';
  if(!ins.brass) return svgWW(ins.layout, f, ins.exclude);
  return ins.brass.type==='slide' ? svgSlide(f) : ins.brass.type==='horn' ? svgHorn(f) : svgValves(f, ins);
}
function renderAbout(){
  const box = $('#about'), ins = S.ins, i = infoFor(ins.id);
  box.innerHTML = `<div class="ab-grid">
      <div class="ab-card"><div class="ab-top"><h2 class="ab-name">${esc(ins.name)}</h2><button class="btn ab-change" id="ab-change" type="button">Change instrument</button></div>
        <div class="ab-dg">${aboutDiagram(ins, S.note)}</div><p class="ab-shown">Shown: <b>${esc(nm(S.note))}</b></p></div>
      <div class="ab-card"><h3>Key facts</h3><dl class="ab-facts">${aboutFacts(ins).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
      ${i.history ? `<div class="ab-card ab-history"><h3>History</h3><p>${esc(i.history)}</p></div>` : ''}
      ${i.care.length ? `<div class="ab-card ab-care"><h3>Care tips</h3><ul>${i.care.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
    </div>`;
  // Diagrams are drawn with room for other layouts; on this page fit the box to what is drawn.
  const svg = box.querySelector('.ab-dg svg');
  if(svg) requestAnimationFrame(() => { try{ const b = svg.getBBox(); if(b.width && b.height) svg.setAttribute('viewBox', `${b.x-8} ${b.y-8} ${b.width+16} ${b.height+16}`); }catch(e){} });
  setHash(ins.id+'-about'); store.set({ins:ins.id});
  $('#ab-change').onclick = () => { const sel = $('#inst-sel'); sel.focus(); try{ sel.showPicker(); }catch(e){} };
}
