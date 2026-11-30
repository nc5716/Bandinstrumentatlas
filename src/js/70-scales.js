/* ===== Scales ===== */
const NAT = [0,2,4,5,7,9,11], LETTERS = 'CDEFGAB';
const SCALE_TYPES = {
  major:   {name:'Major', up:[0,2,4,5,7,9,11]},
  natural: {name:'Natural minor', up:[0,2,3,5,7,8,10]},
  harmonic:{name:'Harmonic minor', up:[0,2,3,5,7,8,11]},
  melodic: {name:'Melodic minor', up:[0,2,3,5,7,9,11], down:[0,2,3,5,7,8,10]},
  chromatic:{name:'Chromatic', up:[0,1,2,3,4,5,6,7,8,9,10,11]},
};
const MAJOR_KEYS = [[0,0],[0,1],[1,-1],[1,0],[2,-1],[2,0],[3,0],[3,1],[4,-1],[4,0],[5,-1],[5,0],[6,-1],[6,0],[0,-1]];
const MINOR_KEYS = [[0,0],[0,1],[1,0],[1,1],[2,-1],[2,0],[3,0],[3,1],[4,0],[4,1],[5,-1],[5,0],[5,1],[6,-1],[6,0]];
const ACC_TXT = {'-2':'𝄫','-1':'♭','0':'','1':'♯','2':'𝄪'};
const LETTER_SHIFT = {0:0,12:0,3:5,'-2':1,'-5':3,'-7':4,'-9':5,'-12':0,'-14':1,'-21':5,'-26':1};
const COMFORT = {piccolo:86, flute:86, oboe:84, englishhorn:81, bassoon:67, ebclarinet:84, clarinet:84, bassclarinet:79, contraalto:77, contrabass:77, altosax:86, tenorsax:86, barisax:86, trumpet:79, mellophone:77, horn:77, trombone:65, basstrombone:62, euphonium:65, baritonetc:79, tuba:53, altoflute:84, contrabassoon:62, altoclarinet:79, sopranosax:86, flugelhorn:77, hornf:74, basstrombonedep:62, euphonium3:65, tuba3:53, sousaphone:53};

/* All-Virginia (VBODA) audition requirements: octaves per written key, lowest starting note,
   chromatic range (written) and chromatic tempo. Scales are called by written key name. */
const VA_KEYS = [[0,0],[3,0],[6,-1],[2,-1],[5,-1],[1,-1],[0,1],[4,-1],[3,1],[0,-1],[6,0],[2,0],[5,0],[1,0],[4,0]];
const VA = {
  piccolo:     {floor:62, oct:{1:'C Db C#', 2:'*'}, chrom:[62,96], ct:120},
  flute:       {floor:60, oct:{3:'C', 2:'*'}, chrom:[60,96], ct:120},
  oboe:        {floor:60, oct:{2:'C Db C# D Eb E', 1:'*'}, chrom:[60,88], ct:120},
  englishhorn: {floor:60, oct:{2:'C Db C# D E', 1:'*'}, chrom:[60,86], ct:120},
  bassoon:     {floor:34, oct:{3:'Bb', 2:'*'}, chrom:[34,70], ct:96},
  ebclarinet:  {floor:52, oct:{3:'E F Gb F# G', 2:'*'}, chrom:[52,91], ct:120},
  clarinet:    {floor:52, oct:{3:'E F Gb F# G', 2:'*'}, chrom:[52,91], ct:120},
  bassclarinet:{floor:52, oct:{1:'Db C# D Eb', 2:'*'}, chrom:[52,84], ct:120},
  contraalto:  {floor:52, oct:{1:'B Cb C Db C# D Eb', 2:'*'}, chrom:[52,80], ct:96},
  contrabass:  {floor:52, oct:{1:'B Cb C Db C# D Eb', 2:'*'}, chrom:[52,80], ct:96},
  altosax:     {floor:58, oct:{1:'Gb F# G Ab A', 2:'*'}, chrom:[58,89], ct:120},
  tenorsax:    {floor:58, oct:{1:'Gb F# G Ab A', 2:'*'}, chrom:[58,89], ct:120},
  barisax:     {floor:58, oct:{1:'Gb F# G Ab A', 2:'*'}, chrom:[58,89], ct:96},
  trumpet:     {floor:54, oct:{1:'Eb E F', 2:'*'}, chrom:[55,84], ct:120},
  horn:        {floor:53, oct:{1:'B Cb C Db C# D Eb E', 2:'*'}, chrom:[53,82], ct:120},
  trombone:    {floor:40, oct:{1:'Db C# D Eb', 2:'*'}, chrom:[41,70], ct:96},
  basstrombone:{floor:30, oct:{2:'*'}, chrom:[36,65], ct:96},
  baritonetc:  {floor:54, oct:{1:'Eb E F', 2:'*'}, chrom:[55,84], ct:120},
  euphonium:   {floor:40, oct:{1:'Db C# D Eb', 2:'*'}, chrom:[41,70], ct:120},
  tuba:        {floor:28, oct:{1:'Db C# D Eb', 2:'*'}, chrom:[29,58], ct:112},
};
const keyTxt = (L,a) => LETTERS[L] + (a===1?'#':a===-1?'b':'');
Object.assign(VA, {hornf:VA.horn, basstrombonedep:VA.basstrombone, euphonium3:VA.euphonium, tuba3:VA.tuba});
function vaOctaves(id, L, a){
  const r = VA[id].oct, k = keyTxt(L,a);
  for(const o in r) if(r[o]!=='*' && r[o].split(' ').includes(k)) return +o;
  for(const o in r) if(r[o]==='*') return +o;
  return 2;
}
const tonicName = (L,a) => LETTERS[L] + ACC_TXT[a];
const fifthsOf = (L,a) => [0,2,4,-1,1,3,5][L] + 7*a;
function respell(L, a, minor){
  let f = fifthsOf(L,a) - (minor?3:0);
  if(f > 7){ const pc = (NAT[L]+a+12)%12; L = (L+1)%7; a = pc - NAT[L]; if(a<-6) a+=12; if(a>6) a-=12; }
  else if(f < -7){ const pc = (NAT[L]+a+12)%12; L = (L+6)%7; a = pc - NAT[L]; if(a<-6) a+=12; if(a>6) a-=12; }
  return [L,a];
}
function writtenTonic(L, a, ins, minor){
  if(!ins.tr) return [L,a];
  const shift = LETTER_SHIFT[ins.tr], pc = (NAT[L]+a - ins.tr + 120)%12, L2 = (L+shift)%7;
  let a2 = pc - NAT[L2]; if(a2>6) a2-=12; if(a2<-6) a2+=12;
  return respell(L2, a2, minor);
}
function concertTonic(L, a, ins, minor){
  if(!ins.tr) return [L,a];
  const shift = (7 - LETTER_SHIFT[ins.tr]) % 7, pc = (NAT[L]+a + ins.tr + 120)%12, L2 = (L+shift)%7;
  let a2 = pc - NAT[L2]; if(a2>6) a2-=12; if(a2<-6) a2+=12;
  return respell(L2, a2, minor);
}
const SHARP_SP = [[0,0],[0,1],[1,0],[1,1],[2,0],[3,0],[3,1],[4,0],[4,1],[5,0],[5,1],[6,0]];
const FLAT_SP  = [[0,0],[1,-1],[1,0],[2,-1],[2,0],[3,0],[4,-1],[4,0],[5,-1],[5,0],[6,-1],[6,0]];
function scaleNotes(startMidi, L, type, octs, endMidi){
  if(type==='chromatic'){
    const hi = endMidi!=null ? endMidi : startMidi + 12*octs, out = [];
    for(let m=startMidi; m<=hi; m++){ const [l,a] = SHARP_SP[m%12]; out.push({m, letter:l, acc:a, deg:''}); }
    for(let m=hi-1; m>=startMidi; m--){ const [l,a] = FLAT_SP[m%12]; out.push({m, letter:l, acc:a, deg:''}); }
    return out.map((n,i)=>({...n, i}));
  }
  const T = SCALE_TYPES[type], up = [], down = [];
  const spell = (m, deg) => { const l = (L+deg)%7; let a = (m%12) - NAT[l]; if(a>6) a-=12; if(a<-6) a+=12; return {m, letter:l, acc:a, deg:deg%7+1}; };
  for(let o=0;o<octs;o++) T.up.forEach((st,i)=> up.push(spell(startMidi+12*o+st, i)));
  up.push(spell(startMidi+12*octs, 0));
  const dsteps = T.down || T.up;
  for(let o=octs-1;o>=0;o--) for(let i=6;i>=0;i--) down.push(spell(startMidi+12*o+dsteps[i], i));
  return up.concat(down).map((n,i)=>({...n, i}));
}
function staffMulti(notes, clef){
  const sp = 8, bottom = 64, bd = clef==='treble' ? 30 : 18, y = dd => bottom - (dd-bd)*sp/2, sc = sp/159;
  const step = notes.length > 30 ? 30 : 34, x0 = 54, W = x0 + notes.length*step + 10;
  let minD = bd, maxD = bd+8;
  notes.forEach(n => { const o = Math.floor((n.m - (NAT[n.letter]+n.acc))/12) - 1; n.d = n.letter + 7*o; minD = Math.min(minD, n.d); maxD = Math.max(maxD, n.d); });
  const top = Math.min(y(maxD)-14, 12), bot = Math.max(y(minD)+14, bottom+12);
  let s = `<svg class="staff-wide" viewBox="0 ${top} ${W} ${bot-top}" width="${W}" role="img" aria-label="Scale on the staff">`;
  for(let i=0;i<5;i++) s += `<line class="sl" x1="2" x2="${W-2}" y1="${bottom-i*sp}" y2="${bottom-i*sp}"/>`;
  if(clef==='treble') s += `<path class="glyph" d="${GLYPH.treble}" transform="translate(6 ${y(32)+0.85*sp}) scale(${sc} ${-sc})"/>`;
  else s += `<path class="glyph" d="${GLYPH.bass}" transform="translate(6 ${y(24)+3.5*sp}) scale(${sc} ${-sc})"/>`;
  notes.forEach((n,i) => {
    const x = x0 + i*step + 14, ny = y(n.d);
    for(let l=bd-2; l>=n.d; l-=2) s += `<line class="sl" x1="${x-10}" x2="${x+10}" y1="${y(l)}" y2="${y(l)}"/>`;
    for(let l=bd+10; l<=n.d; l+=2) s += `<line class="sl" x1="${x-10}" x2="${x+10}" y1="${y(l)}" y2="${y(l)}"/>`;
    if(n.acc){ const g = {1:'sharp',2:'dsharp','-1':'flat','-2':'dflat'}[n.acc], s2 = sc*.5, off = {1:175,2:180,'-1':290,'-2':290}[n.acc]; s += `<path class="glyph" d="${GLYPH[g]}" transform="translate(${x-(n.acc===-2?24:19)} ${ny+off*s2}) scale(${s2} ${-s2})"/>`; }
    s += `<g class="sn" data-i="${i}"><ellipse class="head" cx="${x}" cy="${ny}" rx="6" ry="4.2"/><ellipse class="head-in" cx="${x}" cy="${ny}" rx="3.1" ry="2" transform="rotate(-35 ${x} ${ny})"/></g>`;
  });
  return s + `</svg>`;
}
const SC = { mode:'practice', octsMax:3, type:'major', key:[6,-1], basis:'concert', octs:1, start:null, vaKey:[0,0], vaChrom:false };
function scaleTonics(){ return SC.type==='major' ? MAJOR_KEYS : MINOR_KEYS; }
const sortKeys = list => list.slice().sort((p,q)=> ((NAT[p[0]]+p[1]+12)%12) - ((NAT[q[0]]+q[1]+12)%12) || p[1]-q[1]);
function renderScaleControls(){
  // Drill and checklist exist only for All-Virginia audition instruments (the table VA); anything else falls back to Practice
  const vaOk = !!VA[S.ins.id];
  SC.sub = subFor('scale', SC.sub || 'practice', vaOk ? ['practice','drill','list'] : ['practice']);
  renderSubtabs($('#sc-tabs'), [{id:'practice', label:'Scale practice'}, {id:'drill', label:'Audition drill', hidden:!vaOk}, {id:'list', label:'Audition checklist', hidden:!vaOk}], SC.sub, scPick, 'Scale tools');
  SC.mode = SC.sub==='practice' ? 'practice' : 'va';
  const ins = S.ins, va = SC.mode==='va';
  document.querySelectorAll('.pr-only').forEach(e => e.hidden = va);
  document.querySelectorAll('.va-only').forEach(e => e.hidden = !va);
  $('#drill').hidden = SC.sub!=='drill';
  $('#sc-body').hidden = SC.sub==='list';
  $('#sc-checklist').hidden = SC.sub!=='list';
  $('.sc-controls').hidden = SC.sub==='list';
  if(!va) document.querySelectorAll('.nc').forEach(e => e.hidden = SC.type==='chromatic');
  if(SC.sub==='drill') renderDrill();
  if(va) return;
  if(SC.type!=='chromatic'){
    const keys = sortKeys(scaleTonics());
    if(!keys.some(k=>k[0]===SC.key[0]&&k[1]===SC.key[1])){ const pc = (NAT[SC.key[0]]+SC.key[1]+12)%12; SC.key = keys.find(k=>(NAT[k[0]]+k[1]+12)%12===pc) || keys[0]; }
    $('#sc-key').innerHTML = keys.map(k => `<option value="${k[0]},${k[1]}" ${k[0]===SC.key[0]&&k[1]===SC.key[1]?'selected':''}>${tonicName(k[0],k[1])}</option>`).join('');
  } else {
    $('#sc-key').innerHTML = FLAT_SP.map((k,i) => `<option value="${k[0]},${k[1]}" ${(NAT[SC.key[0]]+SC.key[1]+12)%12===i?'selected':''}>${tonicName(k[0],k[1])}</option>`).join('');
  }
  $('#sc-type').value = SC.type;
  $('#sc-basis-wrap').hidden = !ins.tr || SC.type==='chromatic';
  document.querySelectorAll('.sc-basis').forEach(b => { const on = b.dataset.b===SC.basis; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  document.querySelectorAll('.sc-oct').forEach(b => { const on = +b.dataset.o===SC.octs; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
}
function fitsScale(ins, start, type, o){
  const T = SCALE_TYPES[type];
  for(const st of T.up.concat(T.down||[])) for(let k=0;k<o;k++) if(!fingerings(ins, start+12*k+st).length) return false;
  return fingerings(ins, start+12*o).length>0;
}
function currentScale(){
  const ins = S.ins;
  if(SC.mode==='va'){
    const R = VA[ins.id];
    if(!R) return {ins, va:true, none:true};
    if(SC.vaChrom) return {ins, va:true, chrom:true, start:R.chrom[0], end:R.chrom[1], tempo:R.ct};
    const [wL,wA] = SC.vaKey, octs = vaOctaves(ins.id, wL, wA), pc = (NAT[wL]+wA+120)%12;
    let start = null;
    for(let m=Math.max(ins.min, R.floor); m<=ins.max; m++) if(m%12===pc && fitsScale(ins, m, 'major', octs)){ start = m; break; }
    const [cL,cA] = concertTonic(wL,wA,ins,false);
    return {ins, va:true, wL, wA, cL, cA, octs, start, list:start==null?[]:[start], tempo:100};
  }
  if(SC.type==='chromatic'){
    const R = VA[ins.id], start = R ? R.chrom[0] : ins.min, end = R ? R.chrom[1] : ins.max;
    return {ins, chrom:true, va:!!R, start, end, tempo:+$('#sc-tempo').value||90};
  }
  const minor = SC.type!=='major' && SC.type!=='chromatic';
  let [L,a] = SC.key, wL, wA, cL, cA;
  if(!ins.tr || SC.basis==='written'){ [wL,wA] = ins.tr ? respell(L,a,minor) : [L,a]; [cL,cA] = concertTonic(wL,wA,ins,minor); }
  else { [cL,cA] = [L,a]; [wL,wA] = writtenTonic(L,a,ins,minor); }
  if(SC.type==='chromatic'){ const pcw = (NAT[wL]+wA+120)%12; [wL,wA] = FLAT_SP[pcw]; }
  const pc = (NAT[wL]+wA+120)%12;
  const fits = (s,o) => SC.type==='chromatic' ? (()=>{ for(let m=s;m<=s+12*o;m++) if(!fingerings(ins,m).length) return false; return true; })() : fitsScale(ins, s, SC.type, o);
  const cands = o => { const c = []; for(let m=ins.min; m<=ins.max; m++) if(m%12===pc && fits(m,o)) c.push(m); return c; };
  const avail = [1,2,3].filter(o => cands(o).length);
  let octs = SC.octs; if(!avail.includes(octs)) octs = avail.filter(o=>o<=octs).pop() || avail[avail.length-1] || 1;
  const list = cands(octs);
  let start = SC.start;
  if(!list.includes(start)){ const comfy = list.filter(m => m + 12*octs <= COMFORT[ins.id]); start = comfy.length ? comfy[comfy.length-1] : list[0]; }
  return {ins, wL, wA, cL, cA, octs, avail, list, start, minor, tempo:+$('#sc-tempo').value||90};
}
const noteLabel = n => LETTERS[n.letter] + ACC_TXT[n.acc] + (Math.floor((n.m-(NAT[n.letter]+n.acc))/12)-1);
function renderScale(){
  if(PA.on) paStop();
  $('#pa-bar').hidden = true;
  renderScaleControls();
  if(SC.sub==='list'){ renderChecklist(); setHash(S.ins.id+'-scales-checklist'); return; }
  const c = currentScale(), ins = c.ins, va = SC.mode==='va';
  const empty = msg => { $('#sc-staff').innerHTML = ''; $('#sc-grid').innerHTML = `<p class="empty">${msg}</p>`; SC.notes = null; };
  if(va && c.none){ $('#sc-title').textContent = 'Not part of the All-Virginia wind auditions'; $('#sc-sub').textContent = `${ins.name} has no All-Virginia scale requirements. Use Scale practice to work on any scale.`; $('#va-info').textContent=''; empty('Choose another instrument, or switch to Scale practice.'); return; }
  let notes, title, sub, subHtml = false;   // subHtml: sub is our own chip markup, not text
  if(va && c.chrom){
    notes = scaleNotes(c.start, 0, 'chromatic', 0, c.end);
    title = `All-Virginia chromatic scale: ${nm(c.start)} to ${nm(c.end)}`;
    sub = `Written range for ${ins.name}. Sixteenth notes at quarter = ${c.tempo} minimum; slur ascending, tongue descending${/trombone/.test(ins.id)?' (trombones: legato tongue up, staccato tongue down)':''}.`;
    $('#va-info').innerHTML = `<b>Required:</b> ${nm(c.start)}–${nm(c.end)} · quarter = ${c.tempo}, sixteenth notes`;
  } else if(va){
    if(c.start==null){ empty('This scale is outside the range charted for this instrument.'); return; }
    notes = scaleNotes(c.start, c.wL, 'major', c.octs);
    title = `All-Virginia: ${tonicName(c.wL,c.wA)} major, ${c.octs} octave${c.octs>1?'s':''}`;
    sub = `Called by written key name. ${noteLabel(notes[0])} up to ${noteLabel(notes[notes.length>>1])} and back down${ins.tr?` (sounds concert ${tonicName(c.cL,c.cA)} major)`:''}. Legato tongue up and down, quarter = 100: quarter-note tonic, then eighth notes.`;
    $('#va-info').innerHTML = `<b>Required:</b> ${c.octs} octave${c.octs>1?'s':''} · ${noteLabel(notes[0])}–${noteLabel(notes[notes.length>>1])} · quarter = 100`;
  } else if(c.chrom){
    notes = scaleNotes(c.start, 0, 'chromatic', 0, c.end);
    title = `Chromatic scale: ${nm(c.start)} to ${nm(c.end)}`;
    sub = c.va ? `The All-Virginia audition range for ${ins.name} (written pitch), up and back down. Slur ascending, tongue descending${/trombone/.test(ins.id)?' (trombones: legato tongue up, staccato tongue down)':''}.` : `${ins.name} isn't part of the All-Virginia requirements, so this covers its full charted range (written pitch).`;
  } else {
    document.querySelectorAll('.sc-oct').forEach(b => { const o = +b.dataset.o; b.disabled = !c.avail.includes(o); b.title = b.disabled ? 'Doesn’t fit the charted range in this key' : ''; const on = o===c.octs; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    $('#sc-start').innerHTML = c.list.map(m => `<option value="${m}" ${m===c.start?'selected':''}>${SC.type==='chromatic'?nm(m):tonicName(c.wL,c.wA)+(Math.floor((m-(NAT[c.wL]+c.wA))/12)-1)}</option>`).join('');
    $('#sc-start').disabled = c.list.length < 2;
    const T = SCALE_TYPES[SC.type];
    const wName = `${tonicName(c.wL,c.wA)} ${T.name.toLowerCase()}`, cName = `${tonicName(c.cL,c.cA)} ${T.name.toLowerCase()}`;
    title = ins.tr ? `Concert ${cName} = written ${wName}` : cName[0].toUpperCase()+cName.slice(1);
    subHtml = true; sub = `<span class="chip" title="${c.octs} octave${c.octs>1?'s':''}, up and back down">${c.octs} oct ↑↓</span>`;
    if(c.start==null){ $('#sc-title').textContent = title; $('#sc-sub')[subHtml ? 'innerHTML' : 'textContent'] = sub; empty(`This scale doesn't fit in the range charted for ${esc(ins.name)}.`); return; }
    notes = scaleNotes(c.start, c.wL, SC.type, c.octs);
  }
  $('#sc-title').textContent = title; $('#sc-sub')[subHtml ? 'innerHTML' : 'textContent'] = sub;
  SC.notes = notes; SC.cur = c;
  $('#sc-staff').innerHTML = staffMulti(notes.map(n=>({...n})), ins.clef);
  const horiz = !ins.brass && LAYOUTS[ins.layout].flute;
  $('#sc-grid').className = 'ov-grid sc-rows ' + (horiz ? 'ov-h' : !ins.brass ? 'ov-v' : ins.brass.type==='slide' ? 'ov-s' : ins.brass.type==='horn' ? 'ov-hv' : !ins.brass.vert ? 'ov-b' : 'ov-vb');
  const chromView = SC.type==='chromatic';
  $('#sc-grid').style.setProperty('--cols', chromView ? 12 : 7);
  const mid = notes.findIndex(n => n.m === Math.max(...notes.map(x=>x.m)));
  // one card per pitch: the ascending notes, plus any notes used only on the way down (melodic minor)
  const up = notes.slice(0, mid+1), seen = new Set(up.map(n=>n.m));
  const downOnly = []; notes.slice(mid+1).forEach(n => { if(!seen.has(n.m)){ seen.add(n.m); downOnly.push(n); } });
  const per = SC.type==='chromatic' ? 12 : 7;
  const card = (n, i, extra) => {
    const f = fingerings(ins, n.m)[0];
    const dg = ins.brass ? miniBrass(f, ins) : svgWW(ins.layout, f, ins.exclude, true);
    return `<button class="ov sc-card ${!extra && i===mid?'turn':''} ${!extra && i % per===0?'row-start':''}" data-n="${n.m}" aria-label="${n.deg?'Scale degree '+n.deg+', ':''}${noteLabel(n)}">
      <span class="ov-top"><span class="ov-n">${LETTERS[n.letter]+ACC_TXT[n.acc]}<small>${Math.floor((n.m-(NAT[n.letter]+n.acc))/12)-1}</small></span>${n.deg?`<span class="deg">${n.deg}</span>`:''}</span>
      ${ins.brass?`<span class="ov-f mono">${esc(brassLabel(f, ins))}</span>`:''}
      <span class="ov-dg">${dg}</span>
      <span class="ov-meta">${extra ? 'descending only' : i === mid ? 'top note' : '&nbsp;'}</span>
    </button>`;
  };
  $('#sc-grid').innerHTML = up.map((n,i) => card(n,i,false)).join('');
  $('#sc-down-h').hidden = !downOnly.length;
  $('#sc-grid-down').className = $('#sc-grid').className;
  $('#sc-grid-down').style.setProperty('--cols', per);
  $('#sc-grid-down').innerHTML = downOnly.sort((a,b)=>b.m-a.m).map(n => card(n,0,true)).join('');
  setHash(scaleHash());
  store.set({ins:ins.id, sc:{sub:SC.sub, mode:SC.mode, type:SC.type, key:SC.key, basis:SC.basis, octs:SC.octs, vaKey:SC.vaKey, vaChrom:SC.vaChrom}});
}
let SC_TIMERS = [];
function stopScale(){ SC_TIMERS.forEach(clearTimeout); SC_TIMERS = [];
  if(SC.bus){ const bus = SC.bus; SC.bus = null; try{ bus.gain.cancelScheduledValues(AC.currentTime); bus.gain.setValueAtTime(bus.gain.value, AC.currentTime); bus.gain.linearRampToValueAtTime(0, AC.currentTime + .04); setTimeout(()=>{ try{ bus.disconnect(); }catch(e){} }, 80); }catch(e){} }
  document.querySelectorAll('.sc-card.is-play,.sn.is-play').forEach(e=>e.classList.remove('is-play')); const b = $('#sc-play'); if(b) b.innerHTML = icon('play') + ' Play scale'; SC.playing = false; }
function playScale(){
  if(SC.playing){ stopScale(); return; }
  const notes = SC.notes, c = SC.cur; if(!notes) return;
  const va = SC.mode==='va', chrom = va ? c.chrom : SC.type==='chromatic';
  const bpm = va ? c.tempo : (+$('#sc-tempo').value || 90), beat = 60/bpm;
  // All-Virginia pattern: quarter-note tonic, eighths, quarter on the top note, eighths down, quarter tonic. Chromatic: sixteenths.
  const mid = notes.findIndex(n => n.m === Math.max(...notes.map(x=>x.m)));
  const durs = notes.map((n,i) => chrom ? (va ? .25 : .5) : (va ? ((i===0||i===mid||i===notes.length-1) ? 1 : .5) : 1));
  if(!va && !chrom) durs[durs.length-1] = 2;
  try{ const ac = ctx(); SC.bus = ac.createGain(); SC.bus.gain.value = 1; SC.bus.connect(ac.destination); }catch(e){ SC.bus = null; }
  SC.playing = true; $('#sc-play').innerHTML = icon('stop') + ' Stop';
  let t = 0;
  notes.forEach((n,i) => {
    const d = durs[i]*beat;
    try{ tone(n.m + S.ins.tr, t, Math.max(.08, d*(i===notes.length-1?1.6:.92)), voice(), SC.bus); }catch(e){}
    const at = t;
    SC_TIMERS.push(setTimeout(() => {
      document.querySelectorAll('.sc-card.is-play,.sn.is-play').forEach(e=>e.classList.remove('is-play'));
      const card = document.querySelector(`.sc-card[data-n="${n.m}"]`), head = document.querySelector(`.sn[data-i="${i}"]`);
      card && card.classList.add('is-play'); head && head.classList.add('is-play');
    }, at*1000));
    t += d;
  });
  SC_TIMERS.push(setTimeout(stopScale, (t+beat)*1000));
}
function initScales(){
  const sv = store.get().sc;
  if(sv){ if(SCALE_TYPES[sv.type]) SC.type = sv.type; if(Array.isArray(sv.key)) SC.key = sv.key; if(sv.basis) SC.basis = sv.basis; if(sv.octs) SC.octs = sv.octs; if(Array.isArray(sv.vaKey)) SC.vaKey = sv.vaKey; SC.vaChrom = !!sv.vaChrom; if(['practice','drill','list'].includes(sv.sub)) SC.sub = sv.sub; }
  { const ss = savedSub('scale'); if(['practice','drill','list'].includes(ss)) SC.sub = ss; }
  const re = () => { SC.start = null; stopScale(); renderScale(); };
  $('#sc-key').onchange = e => { SC.key = e.target.value.split(',').map(Number); re(); };
  $('#sc-type').onchange = e => { SC.type = e.target.value; re(); };
  $('#sc-start').onchange = e => { SC.start = +e.target.value; stopScale(); renderScale(); };
  document.querySelectorAll('.sc-basis').forEach(b => b.onclick = () => { SC.basis = b.dataset.b; re(); });
  document.querySelectorAll('.sc-oct').forEach(b => b.onclick = () => { SC.octs = +b.dataset.o; re(); });
  $('#sc-play').onclick = playScale;
  $('#sc-tempo').oninput = e => { $('#sc-bpm').textContent = e.target.value; };
  $('#scales').addEventListener('click', e => { const b = e.target.closest('.sc-card'); if(b){ stopScale(); markPush(); S.note = +b.dataset.n; setView('note'); window.scrollTo({top: $('.ihead').offsetTop - 70}); } });
}

function renderNote(){
  const ins = S.ins, m = S.note, fs = fingerings(ins, m);
  const concert = m + ins.tr;
  $('#n-staff').innerHTML = svgStaff(m, ins.clef);
  $('#n-name').innerHTML = `${PCN[m%12]}<span class="o">${oct(m)}</span>`;
  $('#n-enh').textContent = enh(m) ? 'also '+enh(m) : '';
  $('#n-concert').textContent = ins.tr ? `Written · sounds ${nm(concert)} concert` : 'Concert pitch';
  $('#n-count').textContent = `${fs.length} fingering${fs.length===1?'':'s'}`;
  const std = fs[0], alts = fs.slice(1);
  const hz = !ins.brass && LAYOUTS[ins.layout].flute;
  ['#alts','#tr-from','#tr-to'].forEach(id => $(id).classList.toggle('horiz-grid', hz));
  $('#std').innerHTML = std ? (ins.brass ? brassCard(std, ins, true) : wwCard(std, ins, true)) : '<p class="empty">No fingering listed for this note.</p>';
  $('#alt-h').hidden = !alts.length;
  $('#alts').innerHTML = alts.map(f => ins.brass ? brassCard(f, ins) : wwCard(f, ins)).join('');
  // trills
  const tw = $('#trills-wrap');
  if(ins.brass){ tw.hidden = true; }
  else {
    tw.hidden = false;
    const all = PARSED[ins.id].trills, from = all.filter(t=>t.lo===m), to = all.filter(t=>t.hi===m);
    const card = t => wwCard(t.f, ins, false, `<div class="tr-head"><span class="mono">${nm(t.lo)} ⇄ ${nm(t.hi)}</span><span class="iv">${IV[t.hi-t.lo]||''}</span><button class="mini play-tr" data-lo="${t.lo}" data-hi="${t.hi}" aria-label="Play the trill ${nm(t.lo)} to ${nm(t.hi)}">${icon('play')} Hear</button></div>`);
    $('#tr-from').innerHTML = from.length ? from.map(card).join('') : `<p class="empty">No special trill fingering starting on ${nm(m)}. Use the regular fingerings for both notes.</p>`;
    $('#tr-to-h').hidden = !to.length;
    $('#tr-to').innerHTML = to.map(card).join('');
    $('#tr-from-h').textContent = `Trills up from ${nm(m)}`;
    $('#tr-to-h').textContent = `Trills up to ${nm(m)}`;
  }
  document.querySelectorAll('#strip .nk').forEach(b => { const on = +b.dataset.n===m; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  $('#prev').disabled = !findStep(-1); $('#next').disabled = !findStep(1);
  updatePinnedNote();
  store.set({ins:ins.id, note:m});
  setHash(ins.id+'-'+slug(m));
}
function findStep(dir){
  for(let m=S.note+dir; m>=S.ins.min && m<=S.ins.max; m+=dir) if(fingerings(S.ins,m).length) return m;
  return null;
}
function selectInst(id, note){
  if(S.perc) hidePerc();
  const ins = INSTRUMENTS.find(i=>i.id===id) || defaultInstrument();
  S.ins = ins;
  let m = note;
  if(m==null || m<ins.min || m>ins.max || !fingerings(ins,m).length){
    m = Math.round((ins.min+ins.max)/2) - 4;
    while(m<=ins.max && !fingerings(ins,m).length) m++;
  }
  S.note = m;
  renderSidebar(); renderInst(); updatePinnedNote();
  renderView(true);
}
function selectNote(m){ S.note = m; updatePinnedNote(); if(S.view!=='note') setView('note'); else { renderNote(); scrollStrip(); } }

