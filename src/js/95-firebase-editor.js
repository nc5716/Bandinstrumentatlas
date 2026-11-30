/* ===== Live fingering edits (Firebase) + teacher editor at #editor =====
   Everyone: reads saved edits from Firestore (collection "atlas") and applies them over the built-in charts.
   Teacher only: signs in with Google on #editor and writes edits; Firestore rules decide who may write. */
const FB = {
  project:'band-atlas',
  admin:'nc5716@ccpsweb.org',      // the one account the editor treats as the owner (rules enforce it server-side)
  config:null,                      // paste the web-app config object here to enable sign-in off Firebase Hosting
  sdk:'https://www.gstatic.com/firebasejs/10.12.2/',
};
const FS_URL = `https://firestore.googleapis.com/v1/projects/${FB.project}/databases/(default)/documents/atlas`;
const BUILTIN_WW = Object.assign({}, WW_DATA);
const OVR_DOCS = {};   // doc id -> json string, as last applied
const WW_GROUPS = [
  {data:'flute', name:'Flute', base:'flute'},
  {data:'oboe', name:'Oboe', base:'oboe'},
  {data:'clarinet', name:'Clarinet', base:'clarinet'},
  {data:'sax', name:'Saxophone', base:'barisax'},
  {data:'bassoon', name:'Bassoon', base:'bassoon'},
];
const ED_SP = ['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'];
const edName = m => ED_SP[m%12] + (Math.floor(m/12)-1);

/* ---------- applying saved edits ---------- */
function ovrApply(docs){
  const changedWW = new Set(), changedBr = new Set(), changedInfo = new Set();
  const ids = new Set([...Object.keys(OVR_DOCS), ...Object.keys(docs)]);
  for(const id of ids){
    const v = docs[id] || null;
    if((OVR_DOCS[id]||null) === v) continue;
    if(v) OVR_DOCS[id] = v; else delete OVR_DOCS[id];
    const [kind, key] = [id.slice(0, id.indexOf('_')), id.slice(id.indexOf('_')+1)];
    try{
      if(kind==='ww' && BUILTIN_WW[key]!=null){ WW_DATA[key] = v ? JSON.parse(v).text : BUILTIN_WW[key]; changedWW.add(key); }
      if(kind==='brass'){ if(v) BRASS_OVR[key] = JSON.parse(v).notes; else delete BRASS_OVR[key]; changedBr.add(key); }
      if(kind==='info'){ changedInfo.add(key); delete INFO_OVR[key]; if(v) INFO_OVR[key] = infoClean(JSON.parse(v)); }
    }catch(e){ console.warn('bad override', id, e); }
  }
  for(const ins of INSTRUMENTS) if(!ins.brass && changedWW.has(ins.data)){ buildWW(ins); if(typeof XP_IDX!=='undefined') delete XP_IDX[ins.id]; }
  // Home and the instrument page show instrument info: redraw them in place (before init(), S.ins is not set yet)
  if(changedInfo.size && S.ins){   // S.ins is set by init(), which runs after ED exists
    if(!S.perc && noteless(S.view)){
      // keep keyboard focus on the same control after the redraw
      const a = document.activeElement, inPage = a && a.closest && a.closest('#home, #about');
      const key = inPage ? (a.id ? '#' + a.id : a.dataset && a.dataset.go ? `.home-card[data-go="${a.dataset.go}"]` : null) : null;
      renderView(false);
      const back = key && document.querySelector(key); if(back) back.focus({preventScroll:true});
    }
    // an open Home info form with no typing yet picks up saved edits that arrive late, so Save never writes old drafts back
    if(ED.info && !ED.infoDirty && changedInfo.has(ED.info.id)){ edInfoLoad(ED.info.id); edRender(); }
  }
  if(changedWW.size || changedBr.size){ if(typeof INDEX!=='undefined') INDEX = null; return true; }
  return false;
}
// Keeps only the info fields the site shows, as plain strings (saved docs are data, never markup).
function infoClean(o){
  const out = {}; if(!o || typeof o !== 'object') return out;
  for(const k of ['made','role','history']) if(typeof o[k] === 'string') out[k] = o[k];
  if(Array.isArray(o.care)) out.care = o.care.filter(t => typeof t === 'string' && t.trim()).map(t => t.trim());
  return out;
}
function ovrFromFirestore(json){
  const docs = {};
  for(const d of (json.documents||[])){
    const id = d.name.split('/').pop(), f = d.fields && d.fields.json;
    if(f && f.stringValue) docs[id] = f.stringValue;
  }
  return docs;
}
function ovrCacheGet(){ try{ return JSON.parse(localStorage.getItem('atlas-ovr')||'{}'); }catch(e){ return {}; } }
function ovrCacheSet(d){ try{ localStorage.setItem('atlas-ovr', JSON.stringify(d)); }catch(e){} }
ovrApply(ovrCacheGet());     // runs before init(), so cached edits show with no flash
// init() rewrites the hash on load, so remember a #editor deep link before it runs
const ED_DEEP_LINK = location.hash==='#editor';

function ovrRefreshPage(){
  if(!S.ins || S.perc) return;
  const id = S.ins.id, n = S.note;
  try{ selectInst(id, n); }catch(e){}
}
async function ovrFetch(){
  try{
    const r = await fetch(FS_URL + '?pageSize=300', {cache:'no-store'});
    if(!r.ok) return;
    const docs = ovrFromFirestore(await r.json());
    ovrCacheSet(docs);
    if(ovrApply(docs)) ovrRefreshPage();
  }catch(e){}
}

/* ---------- auth + writes (editor only) ---------- */
const ED = { user:null, auth:null, mod:null, inst:'clarinet', note:null, dirty:false, work:null, msg:'', arm:null,
  tab:'fing', info:null, infoDirty:false };   // tab: 'fing' (fingerings) or 'info' (Home info)
async function fbConfig(){
  if(FB.config) return FB.config;
  try{ const r = await fetch('/__/firebase/init.json'); if(r.ok){ const c = await r.json(); if(c && c.apiKey) return c; } }catch(e){}
  return null;
}
async function fbAuthInit(){
  if(ED.auth) return true;
  const cfg = await fbConfig();
  if(!cfg){ ED.msg = 'nocfg'; return false; }
  const app = await import(FB.sdk + 'firebase-app.js'), au = await import(FB.sdk + 'firebase-auth.js');
  const a = app.initializeApp(cfg, 'atlas-editor');
  ED.mod = au; ED.auth = au.getAuth(a);
  au.onAuthStateChanged(ED.auth, u => { ED.user = u; edRender(); });
  return true;
}
async function fbSignIn(){
  try{ await ED.mod.signInWithPopup(ED.auth, new ED.mod.GoogleAuthProvider()); }
  catch(e){ ED.msg = 'Sign-in didn’t finish: ' + (e.code||e.message); edRender(); }
}
async function fbWrite(id, obj){
  const tok = await ED.user.getIdToken();
  const body = {fields:{json:{stringValue:JSON.stringify(obj)}, by:{stringValue:ED.user.email||''}, at:{timestampValue:new Date().toISOString()}}};
  const r = await fetch(`${FS_URL}/${id}`, {method:'PATCH', headers:{'Authorization':'Bearer '+tok, 'Content-Type':'application/json'}, body:JSON.stringify(body)});
  if(!r.ok) throw new Error(r.status===403 ? 'This Google account isn’t allowed to save.' : 'Save failed ('+r.status+').');
}
async function fbDelete(id){
  const tok = await ED.user.getIdToken();
  const r = await fetch(`${FS_URL}/${id}`, {method:'DELETE', headers:{'Authorization':'Bearer '+tok}});
  if(!r.ok && r.status!==404) throw new Error(r.status===403 ? 'This Google account isn’t allowed to save.' : 'Restore failed ('+r.status+').');
}

/* ---------- working copies ---------- */
const edGroup = id => WW_GROUPS.find(g=>g.data===id);
const edIns = () => edGroup(ED.inst) ? INSTRUMENTS.find(i=>i.id===edGroup(ED.inst).base) : INSTRUMENTS.find(i=>i.id===ED.inst);
const edIsWW = () => !!edGroup(ED.inst);
function edLoadWork(){
  if(edIsWW()){
    const list = [];
    for(let line of WW_DATA[ED.inst].split('\n')){
      line = line.trim(); if(!line) continue;
      const r = /^(\S+?)(?:~(\S+))?\s+([=+])\s+([^;]*?)\s*(?:;\s*(.*))?$/.exec(line); if(!r) continue;
      const f = parseFing(r[4]);
      list.push({lo:parseNote(r[1]), hi:r[2]?parseNote(r[2]):null, std:r[3]==='=', keys:f.keys, trill:f.trill, note:r[5]||''});
    }
    ED.work = list;
  } else {
    const ins = edIns(), o = {};
    for(const [n, arr] of Object.entries(BRASS_OVR[ins.id]||{})) o[n] = arr.map(x=>({...x}));
    ED.work = o;
  }
  ED.dirty = false;
}
function edSerialize(){
  const L = LAYOUTS[edIns().layout], order = L.keys.map(k=>k.id);
  const pos = id => { const i = order.indexOf(id); return i<0 ? 999 : i; };
  return ED.work.map(e => {
    const ids = [...new Set([...Object.keys(e.keys), ...e.trill])].sort((a,b)=>pos(a)-pos(b));
    const toks = ids.map(id => e.trill.has(id) ? '^'+id : e.keys[id]==='c' ? id : id + e.keys[id]);
    const note = (e.note||'').replace(/[;\n\r]/g, ',').trim();
    return `${edName(e.lo)}${e.hi!=null?'~'+edName(e.hi):''} ${e.std?'=':'+'} ${toks.join(' ')||'-'}${note?' ; '+note:''}`;
  }).join('\n');
}
const edNoteEntries = m => ED.work.filter(e=>e.lo===m && e.hi==null).sort((a,b)=>b.std-a.std);
const edTrills = m => ED.work.filter(e=>e.lo===m && e.hi!=null);
function edRange(){
  const ins = edIns();
  if(!edIsWW()) return [ins.min, ins.max];
  const ms = ED.work.filter(e=>e.hi==null).map(e=>e.lo);
  return [Math.min(...ms), Math.max(...ms)+2];
}
function edTouch(){ ED.dirty = true; edRender(); }

/* brass: work out partial etc. from a setting; null if it can't make note n */
function edBrassOpt(ins, n, set){
  const B = ins.brass;
  if(B.type==='valve' || B.type==='horn'){
    const combos = B.valves===4 ? V4 : V3, ent = combos.find(x=>x[0]===set.c); if(!ent) return null;
    const low = ent[1];
    if(B.type==='horn'){
      const side = (!B.single && set.side==='B♭') ? 'B♭' : 'F', fund = side==='F' ? 36 : 41;
      const parts = side==='F' ? [2,3,4,5,6,8,9,10,12,15,16] : [2,3,4,5,6,8,9,10,12];
      const p = parts.find(p => fund + OFF[p] - low === n);
      return p==null ? null : {p, c:set.c, low, side, single:!!B.single};
    }
    const p = B.partials.find(p => B.fund + OFF[p] - low === n);
    return p==null ? null : {p, c:set.c, low};
  }
  const att = (B.atts||[]).find(a=>a.tag===set.attTag) || null, low = att ? att.low : 0;
  if(att && set.pos > att.max) return null;
  const parts = att ? [2,3,4,5,6] : [2,3,4,5,6,7,8,9,10,12].concat(B.pedal ? [1] : []);
  const p = parts.find(p => 34 - low + OFF[p] - (set.pos-1) === n);
  if(p==null) return null;
  return att ? {p, pos:set.pos, att:low, attName:att.name, attTag:att.tag} : {p, pos:set.pos, att:0, pedal:p===1};
}
function edBrassList(m){
  const ins = edIns();
  if(ED.work[m]) return ED.work[m];
  return (brassNote(ins, m)||[]).map(o => { const x = {...o}; delete x.std; return x; });
}

/* ---------- editor page ---------- */
function edOpen(){
  if(!ED.note){ ED.inst = S.ins && !S.ins.brass ? S.ins.data : (S.ins ? S.ins.id : 'clarinet'); }
  edLoadWork();
  const [lo, hi] = edRange();
  if(ED.note==null || ED.note<lo || ED.note>hi) ED.note = S.ins && edIns()===S.ins ? S.note : Math.round((lo+hi)/2);
  $('#editor').hidden = false; document.documentElement.classList.add('ed-open');
  edRender();
  fbAuthInit().then(()=>edRender()).catch(e=>{ ED.msg = 'Couldn’t load sign-in: '+e.message; edRender(); });
}
function edClose(){
  $('#editor').hidden = true; document.documentElement.classList.remove('ed-open');
  if(location.hash==='#editor'){ try{ history.replaceState(null,'','#'); }catch(e){} }
  ovrRefreshPage();
}
function edCanSave(){ return ED.user && !ED.user.isAnonymous; }
function edWWCard(e, i, kind){
  const ins = edIns(), L = LAYOUTS[ins.layout], hz = !!L.flute;
  const f = {keys:e.keys, trill:e.trill};
  const pt = pressText(L, f);
  let head = '';
  if(kind==='std') head = `<span class="ed-tag std">Standard</span>`;
  else if(kind==='alt') head = `<span class="ed-tag">Alternate</span><button class="mini ed-act" data-a="std" data-i="${i}">Make standard</button>`;
  else head = `<span class="ed-tag tr">Trill</span><label class="ed-to">to <select class="ed-hi" data-i="${i}">${[1,2,3,4].map(d=>`<option value="${e.lo+d}" ${e.lo+d===e.hi?'selected':''}>${nm(e.lo+d)}</option>`).join('')}</select></label>`;
  const tools = `${kind!=='tr'?`<button class="mini ed-act" data-a="up" data-i="${i}" aria-label="Move up">↑</button><button class="mini ed-act" data-a="down" data-i="${i}" aria-label="Move down">↓</button>`:''}<button class="mini ed-act danger" data-a="del" data-i="${i}">Delete</button>`;
  return `<article class="fcard ww ed-card ${hz?'horiz':''}" data-i="${i}">
    <div class="ed-head">${head}<span class="ed-tools">${tools}</span></div>
    <div class="ed-dg" data-i="${i}" data-kind="${kind}">${svgWW(ins.layout, f)}</div>
    <p class="fc-press"><span class="lbl">Press</span> ${pt.press.length?esc(pt.press.join(' · ')):'Nothing — all keys open'}${pt.trill.length?`<br><span class="lbl">Trill</span> ${esc(pt.trill.join(' · '))}`:''}</p>
    <label class="ed-cmt"><span>Note shown under this fingering</span><input type="text" data-i="${i}" maxlength="160" value="${esc(e.note||'')}" placeholder="e.g. Slightly flat. Good for soft entrances."></label>
  </article>`;
}
function edBrassCard(o, i, m){
  const ins = edIns(), B = ins.brass;
  let ctl = '';
  if(B.type==='slide'){
    ctl += `<div class="seg ed-pos">${[1,2,3,4,5,6,7].map(p=>`<button data-i="${i}" data-p="${p}" class="${p===o.pos?'is-on':''}">${p}</button>`).join('')}</div>`;
    if((B.atts||[]).length) ctl += `<label class="ed-to">Trigger <select class="ed-att" data-i="${i}"><option value="">None</option>${B.atts.map(a=>`<option value="${a.tag}" ${o.att&&o.attTag===a.tag?'selected':''}>${esc(a.name)}</option>`).join('')}</select></label>`;
  } else {
    const nv = B.type==='horn' ? 3 : (B.valves||3), on = new Set(o.c==='0'?[]:o.c.split('-'));
    if(B.type==='horn' && !B.single) ctl += `<div class="seg ed-side">${['F','B♭'].map(s=>`<button data-i="${i}" data-s="${s}" class="${(o.side||'F')===s?'is-on':''}">${s==='F'?'F side':'B♭ side (thumb)'}</button>`).join('')}</div>`;
    ctl += `<div class="seg ed-val">${Array.from({length:nv},(_,k)=>String(k+1)).map(v=>`<button data-i="${i}" data-v="${v}" class="${on.has(v)?'is-on':''}">${v}</button>`).join('')}</div>`;
  }
  const ok = o.p!=null;
  const lab = ok ? `Partial ${o.p}${PTEND[o.p]?' · '+PTEND[o.p]:''}` : `This setting can’t play ${nm(m)}`;
  return `<article class="fcard ed-card ${ok?'':'ed-bad'}" data-i="${i}">
    <div class="ed-head">${i===0?'<span class="ed-tag std">Standard</span>':`<span class="ed-tag">Alternate</span><button class="mini ed-bact" data-a="std" data-i="${i}">Make standard</button>`}<span class="ed-tools"><button class="mini ed-bact" data-a="up" data-i="${i}" aria-label="Move up">↑</button><button class="mini ed-bact" data-a="down" data-i="${i}" aria-label="Move down">↓</button><button class="mini ed-bact danger" data-a="del" data-i="${i}">Delete</button></span></div>
    <div class="ed-bdg">${ok ? miniBrass({...o}, ins) : ''}<div class="ed-bctl">${ctl}<p class="fc-meta ${ok?'':'ed-warn'}">${esc(lab)}</p></div></div>
    <label class="ed-cmt"><span>Note shown under this fingering</span><input type="text" class="ed-bn" data-i="${i}" maxlength="160" value="${esc(o.note||'')}"></label>
  </article>`;
}
function edWho(){
  return ED.user ? `<span class="ed-who">Signed in as <b>${esc(ED.user.email||'')}</b></span><button class="btn" id="ed-out">Sign out</button>`
    : ED.msg==='nocfg' ? `<span class="ed-who warn">Sign-in isn’t set up yet (no Firebase web app found).</span>`
    : `<button class="btn ed-primary" id="ed-in">Sign in with Google</button>`;
}
function edTabs(){
  return `<div class="ed-tabs" role="group" aria-label="What to edit">${[['fing','Fingerings'],['info','Home info']].map(([k,t]) => `<button class="ed-tab ${ED.tab===k?'is-on':''}" type="button" data-tab="${k}" aria-pressed="${ED.tab===k}">${t}</button>`).join('')}</div>`;
}
/* ---------- Home info tab: Made of, Section role, History, Care tips per instrument (Firestore info_<id>) ---------- */
function edInfoLoad(id){
  const i = infoFor(id);
  ED.info = {id, made:i.made, role:i.role, history:i.history, care:i.care.join('\n')}; ED.infoDirty = false;
}
function edInfoRender(box, who){
  if(!ED.info) edInfoLoad(S.ins ? S.ins.id : 'clarinet');
  const f = ED.info, edited = !!OVR_DOCS['info_'+f.id], ins = INSTRUMENTS.find(i => i.id===f.id);
  const opts = ['Woodwinds','Brass'].map(fam => `<optgroup label="${fam}">${INSTRUMENTS.filter(i => i.fam===fam).map(i => `<option value="${i.id}" ${i.id===f.id?'selected':''}>${esc(i.name)}</option>`).join('')}</optgroup>`).join('');
  box.innerHTML = `<div class="ed-wrap">
    <header class="ed-top"><div><h2>Home info</h2><p class="nsub">What the instrument page shows. Changes go live for everyone as soon as you save.</p></div><div class="ed-acct">${who}<button class="btn" id="ed-close">Close</button></div></header>
    ${edTabs()}
    ${ED.msg && ED.msg!=='nocfg' ? `<p class="ed-msg">${esc(ED.msg)}</p>`:''}
    <div class="ed-bar"><label class="fld"><span>Instrument</span><select id="ed-info-inst">${opts}</select></label>
      <button class="btn ed-restore" id="ed-info-restore" type="button" ${edited && edCanSave() ? '' : 'disabled'}>${ED.arm==='info-restore' ? 'Click again to confirm' : 'Restore built-in '+esc(ins ? ins.name : '')+' info'}</button></div>
    <div class="ed-info">
      <label class="fld"><span>Made of</span><input id="ed-info-made" type="text" value="${esc(f.made)}"></label>
      <label class="fld"><span>Section role</span><input id="ed-info-role" type="text" value="${esc(f.role)}"></label>
      <label class="fld"><span>History (2-3 sentences)</span><textarea id="ed-info-history" rows="4">${esc(f.history)}</textarea></label>
      <label class="fld"><span>Care tips (one per line)</span><textarea id="ed-info-care" rows="6">${esc(f.care)}</textarea></label>
    </div>
    <div class="ed-save ${ED.infoDirty?'on':''}"><span>${ED.infoDirty?'Unsaved changes':(edited?'Saved edits in use':'Using the built-in info')}</span>
      <button class="btn" id="ed-info-discard" type="button" ${ED.infoDirty?'':'disabled'}>Discard</button>
      <button class="btn ed-primary" id="ed-info-save" type="button" ${ED.infoDirty&&edCanSave()?'':'disabled'}>${edCanSave()?'Save and publish':'Sign in to save'}</button></div>
  </div>`;
}
async function edInfoSave(){
  const f = ED.info, id = 'info_'+f.id;
  const obj = {made:f.made.trim(), role:f.role.trim(), history:f.history.trim(), care:f.care.split('\n').map(t => t.trim()).filter(Boolean)};
  $('#ed-info-save').disabled = true; $('#ed-info-save').textContent = 'Saving…';
  try{
    await fbWrite(id, obj);
    const docs = Object.assign({}, OVR_DOCS); docs[id] = JSON.stringify(obj);
    ovrCacheSet(docs); ovrApply(docs); ED.msg = ''; edInfoLoad(f.id); edRender();
  }catch(e){ ED.msg = e.message; edRender(); }
}
async function edInfoRestore(){
  const f = ED.info, id = 'info_'+f.id;
  try{
    await fbDelete(id);
    const docs = Object.assign({}, OVR_DOCS); delete docs[id];
    ovrCacheSet(docs); ovrApply(docs); ED.msg = ''; edInfoLoad(f.id); edRender();
  }catch(e){ ED.msg = e.message; edRender(); }
}
function edRender(){
  const box = $('#editor'); if(!box || box.hidden) return;
  const who = edWho();
  if(ED.tab==='info') return edInfoRender(box, who);
  const ins = edIns(), ww = edIsWW(), [lo, hi] = edRange(), m = ED.note;
  const opts = WW_GROUPS.map(g=>`<option value="${g.data}" ${ED.inst===g.data?'selected':''}>${g.name}</option>`).join('')
    + `<optgroup label="Brass">${INSTRUMENTS.filter(i=>i.brass).map(i=>`<option value="${i.id}" ${ED.inst===i.id?'selected':''}>${esc(i.name)}</option>`).join('')}</optgroup>`;
  const shared = ww ? INSTRUMENTS.filter(i=>i.data===ED.inst).map(i=>i.name) : [];
  const has = n => ww ? ED.work.some(e=>e.lo===n && e.hi==null) : true;
  let strip = '';
  for(let n=lo; n<=hi; n++) strip += `<button class="nk ${n===m?'is-on':''} ${has(n)?'':'ed-empty'} ${[1,3,6,8,10].includes(n%12)?'acc':''}" data-n="${n}">${PCN[n%12]}<small>${oct(n)}</small></button>`;
  let body = '';
  if(ww){
    const fs = edNoteEntries(m), trs = edTrills(m);
    body += `<h3 class="ed-h">Fingerings for ${nm(m)}</h3>`;
    body += fs.length ? `<div class="ed-grid">${fs.map((e,k)=>edWWCard(e, ED.work.indexOf(e), k===0?'std':'alt')).join('')}</div>` : `<p class="empty">No fingering for ${nm(m)} yet.</p>`;
    body += `<button class="btn" id="ed-add">+ Add ${fs.length?'an alternate':'a fingering'}</button>`;
    body += `<h3 class="ed-h">Trills up from ${nm(m)}</h3>`;
    body += trs.length ? `<div class="ed-grid">${trs.map(e=>edWWCard(e, ED.work.indexOf(e), 'tr')).join('')}</div>` : `<p class="empty">No trill fingerings start on ${nm(m)}.</p>`;
    body += `<button class="btn" id="ed-addtr">+ Add a trill from ${nm(m)}</button>`;
  } else {
    const list = edBrassList(m), auto = !ED.work[m];
    body += `<h3 class="ed-h">Fingerings for ${nm(m)} ${auto?'<span class="ed-auto">automatic</span>':'<span class="ed-auto on">edited</span>'}</h3>`;
    body += list.length ? `<div class="ed-grid">${list.map((o,i)=>edBrassCard(o,i,m)).join('')}</div>` : `<p class="empty">No fingering for ${nm(m)}.</p>`;
    body += `<button class="btn" id="ed-badd">+ Add a fingering</button>${auto?'':` <button class="btn" id="ed-breset">Use automatic fingerings for ${nm(m)}</button>`}`;
  }
  const edited = OVR_DOCS[(ww?'ww_':'brass_')+(ww?ED.inst:ins.id)];
  const bad = !ww && Object.values(ED.work).some(a=>a.some(o=>o.p==null));
  box.innerHTML = `<div class="ed-wrap">
    <header class="ed-top"><div><h2>Fingering editor</h2><p class="nsub">Changes go live for everyone as soon as you save.</p></div><div class="ed-acct">${who}<button class="btn" id="ed-close">Close</button></div></header>
    ${edTabs()}
    ${ED.msg && ED.msg!=='nocfg' ? `<p class="ed-msg">${esc(ED.msg)}</p>`:''}
    <div class="ed-bar"><label class="fld"><span>Instrument</span><select id="ed-inst">${opts}</select></label>
      ${shared.length>1?`<p class="ed-share">Also changes: ${esc(shared.filter(n=>n!==ins.name).join(', '))}</p>`:''}
      ${edited?`<button class="btn ed-restore" id="ed-restore">${ED.arm==='restore'?'Click again to confirm':'Restore built-in '+esc(ww?edGroup(ED.inst).name:ins.name)+' chart'}</button>`:''}</div>
    <div class="ed-strip">${strip}</div>
    ${ww?`<p class="ed-hint">Click a key to press it. Click a tone hole again to half-cover it, then again to open it. On a trill, click the moving key again to mark it red.</p>`:`<p class="ed-hint">Set the valves or slide position for each fingering. The partial is worked out for you.</p>`}
    ${body}
    <div class="ed-save ${ED.dirty?'on':''}"><span>${ED.dirty?'Unsaved changes':'All changes saved'}</span>
      <button class="btn" id="ed-discard" ${ED.dirty?'':'disabled'}>Discard</button>
      <button class="btn ed-primary" id="ed-save" ${ED.dirty&&edCanSave()&&!bad?'':'disabled'}>${edCanSave()?'Save and publish':'Sign in to save'}</button></div>
  </div>`;
}
function edCycleWW(e, id, isTrill){
  const st = e.trill.has(id) ? 'tr' : (e.keys[id]||'');
  const ins = edIns(), L = LAYOUTS[ins.layout], k = L.keys.find(k=>k.id===id);
  const used = new Set(ED.work.flatMap(x=>Object.values(x.keys)));
  let cyc = [''];
  cyc.push('c');
  if(k && k.t==='h' && /^[LR][123]$/.test(id)) ['h','q','t'].forEach(s=>{ if(s==='h' || used.has(s)) cyc.push(s); });
  if(isTrill) cyc.push('tr');
  const nx = cyc[(cyc.indexOf(st)+1) % cyc.length];
  e.trill.delete(id); delete e.keys[id];
  if(nx==='tr') e.trill.add(id); else if(nx) e.keys[id] = nx;
}
function edMove(i, dir){
  const e = ED.work[i], peers = ED.work.map((x,j)=>j).filter(j=>ED.work[j].lo===e.lo && ED.work[j].hi==null);
  const sorted = peers.slice().sort((a,b)=>ED.work[b].std-ED.work[a].std || a-b), k = sorted.indexOf(i), t = sorted[k+dir];
  if(t==null) return;
  if(e.std || ED.work[t].std){ const a = ED.work[i], b = ED.work[t]; [a.std, b.std] = [b.std, a.std]; }
  [ED.work[i], ED.work[t]] = [ED.work[t], ED.work[i]];
}
function edBrassSet(m, i, fn){
  const ins = edIns();
  const list = edBrassList(m).map(o=>({...o}));
  const o = list[i];
  const set = ins.brass.type==='slide' ? {pos:o.pos||1, attTag:o.att?o.attTag:''} : {c:o.c||'0', side:o.side||'F'};
  fn(set);
  const r = edBrassOpt(ins, m, set);
  const keep = {note:o.note||''};
  list[i] = r ? {...r, ...keep} : (ins.brass.type==='slide' ? {pos:set.pos, att:set.attTag?1:0, attTag:set.attTag, p:null, ...keep} : {c:set.c, side:set.side, p:null, ...keep});
  ED.work[m] = list; edTouch();
}
async function edSave(){
  const ins = edIns(), ww = edIsWW();
  const id = ww ? 'ww_'+ED.inst : 'brass_'+ins.id;
  const obj = ww ? {text:edSerialize()} : {notes:ED.work};
  $('#ed-save').disabled = true; $('#ed-save').textContent = 'Saving…';
  try{
    if(!ww && !Object.keys(ED.work).length) await fbDelete(id); else await fbWrite(id, obj);
    const docs = Object.assign({}, OVR_DOCS); if(!ww && !Object.keys(ED.work).length) delete docs[id]; else docs[id] = JSON.stringify(obj);
    ovrCacheSet(docs); ovrApply(docs);
    ED.msg = ''; edLoadWork(); edRender();
  }catch(e){ ED.msg = e.message; edRender(); }
}
async function edRestore(){
  const ins = edIns(), ww = edIsWW(), id = ww ? 'ww_'+ED.inst : 'brass_'+ins.id;
  try{
    await fbDelete(id);
    const docs = Object.assign({}, OVR_DOCS); delete docs[id];
    ovrCacheSet(docs); ovrApply(docs); ED.msg = ''; edLoadWork(); edRender();
  }catch(e){ ED.msg = e.message; edRender(); }
}
function initEditor(){
  const box = $('#editor');
  box.addEventListener('click', e => {
    const t = e.target;
    if(ED.arm && !t.closest('#ed-restore, #ed-info-restore')){ ED.arm = null; }
    const tb = t.closest('.ed-tab'); if(tb){ ED.tab = tb.dataset.tab; ED.msg = ''; return edRender(); }
    if(t.closest('#ed-info-save')) return edInfoSave();
    if(t.closest('#ed-info-discard')){ edInfoLoad(ED.info.id); return edRender(); }
    if(t.closest('#ed-info-restore')){ if(!edCanSave()){ ED.msg='Sign in to restore.'; return edRender(); } if(ED.arm==='info-restore'){ ED.arm=null; return edInfoRestore(); } ED.arm='info-restore'; return edRender(); }
    if(t.closest('#ed-close')) return edClose();
    if(t.closest('#ed-in')) return fbSignIn();
    if(t.closest('#ed-out')) return ED.mod.signOut(ED.auth);
    if(t.closest('#ed-save')) return edSave();
    if(t.closest('#ed-discard')){ edLoadWork(); return edRender(); }
    if(t.closest('#ed-restore')){ if(!edCanSave()){ ED.msg='Sign in to restore.'; return edRender(); } if(ED.arm==='restore'){ ED.arm=null; return edRestore(); } ED.arm='restore'; return edRender(); }
    const nk = t.closest('.ed-strip .nk'); if(nk){ ED.note = +nk.dataset.n; return edRender(); }
    // woodwind
    const kg = t.closest('.ed-dg svg [data-k]');
    if(kg){ const d = kg.closest('.ed-dg'), en = ED.work[+d.dataset.i]; edCycleWW(en, kg.dataset.k, d.dataset.kind==='tr'); return edTouch(); }
    const act = t.closest('.ed-act');
    if(act){ const i = +act.dataset.i, en = ED.work[i];
      if(act.dataset.a==='del') ED.work.splice(i,1);
      if(act.dataset.a==='std'){ ED.work.forEach(x=>{ if(x.lo===en.lo && x.hi==null) x.std = false; }); en.std = true; }
      if(act.dataset.a==='up') edMove(i,-1);
      if(act.dataset.a==='down') edMove(i,1);
      return edTouch(); }
    if(t.closest('#ed-add')){ const fs = edNoteEntries(ED.note), base = fs[0];
      const ne = {lo:ED.note, hi:null, std:!fs.length, keys:base?{...base.keys}:{}, trill:new Set(), note:''};
      const last = ED.work.reduce((a,x,j)=>x.lo<=ED.note && x.hi==null ? j : a, -1);
      ED.work.splice(last+1, 0, ne); return edTouch(); }
    if(t.closest('#ed-addtr')){ const base = edNoteEntries(ED.note)[0];
      ED.work.push({lo:ED.note, hi:ED.note+2, std:true, keys:base?{...base.keys}:{}, trill:new Set(), note:''}); return edTouch(); }
    // brass
    const m = ED.note;
    const bp = t.closest('.ed-pos button'); if(bp) return edBrassSet(m, +bp.dataset.i, s=>{ s.pos = +bp.dataset.p; });
    const bv = t.closest('.ed-val button'); if(bv) return edBrassSet(m, +bv.dataset.i, s=>{ const on = new Set(s.c==='0'?[]:s.c.split('-')); on.has(bv.dataset.v)?on.delete(bv.dataset.v):on.add(bv.dataset.v); s.c = on.size?[...on].sort().join('-'):'0'; });
    const bs = t.closest('.ed-side button'); if(bs) return edBrassSet(m, +bs.dataset.i, s=>{ s.side = bs.dataset.s; });
    const ba = t.closest('.ed-bact');
    if(ba){ const list = edBrassList(m).map(o=>({...o})), i = +ba.dataset.i;
      if(ba.dataset.a==='del') list.splice(i,1);
      if(ba.dataset.a==='std' || (ba.dataset.a==='up' && i>0)){ const j = ba.dataset.a==='std'?0:i-1; const [x] = list.splice(i,1); list.splice(j,0,x); }
      if(ba.dataset.a==='down' && i<list.length-1){ const [x] = list.splice(i,1); list.splice(i+1,0,x); }
      ED.work[m] = list; return edTouch(); }
    if(t.closest('#ed-badd')){ const ins = edIns(), list = edBrassList(m).map(o=>({...o}));
      const set = ins.brass.type==='slide' ? {pos:1, attTag:''} : {c:'0', side:'F'};
      const r = edBrassOpt(ins, m, set);
      list.push(r ? {...r, note:''} : (ins.brass.type==='slide' ? {pos:1, att:0, p:null, note:''} : {c:'0', side:'F', p:null, note:''}));
      ED.work[m] = list; return edTouch(); }
    if(t.closest('#ed-breset')){ delete ED.work[m]; return edTouch(); }
  });
  box.addEventListener('change', e => {
    const t = e.target;
    if(t.id==='ed-info-inst'){
      if(ED.infoDirty){ ED.msg = 'Save or discard your changes before switching instruments.'; t.value = ED.info.id; return edRender(); }
      ED.msg = ''; edInfoLoad(t.value); return edRender();
    }
    if(t.id==='ed-inst'){
      if(ED.dirty){ ED.msg = 'Save or discard your changes before switching instruments.'; t.value = ED.inst; return edRender(); }
      ED.inst = t.value; ED.msg = ''; edLoadWork(); const [lo,hi] = edRange(); if(ED.note<lo||ED.note>hi) ED.note = Math.round((lo+hi)/2); return edRender();
    }
    if(t.classList.contains('ed-hi')){ ED.work[+t.dataset.i].hi = +t.value; return edTouch(); }
    if(t.classList.contains('ed-att')) return edBrassSet(ED.note, +t.dataset.i, s=>{ s.attTag = t.value; });
  });
  box.addEventListener('input', e => {
    const t = e.target;
    const fk = {'ed-info-made':'made', 'ed-info-role':'role', 'ed-info-history':'history', 'ed-info-care':'care'}[t.id];
    if(fk){ ED.info[fk] = t.value;
      if(!ED.infoDirty){ ED.infoDirty = true; const s = $('#editor .ed-save'); s.classList.add('on'); s.querySelector('span').textContent = 'Unsaved changes'; $('#ed-info-discard').disabled = false; if(edCanSave()) $('#ed-info-save').disabled = false; }
      return; }
    if(t.matches('.ed-cmt input:not(.ed-bn)')){ ED.work[+t.dataset.i].note = t.value; if(!ED.dirty){ ED.dirty = true; const s = $('#editor .ed-save'); s.classList.add('on'); s.querySelector('span').textContent='Unsaved changes'; $('#ed-discard').disabled=false; if(edCanSave()) $('#ed-save').disabled=false; } }
    if(t.matches('.ed-bn')){ const m = ED.note, list = edBrassList(m).map(o=>({...o})); list[+t.dataset.i].note = t.value; ED.work[m] = list;
      if(!ED.dirty){ ED.dirty = true; const s = $('#editor .ed-save'); s.classList.add('on'); s.querySelector('span').textContent='Unsaved changes'; $('#ed-discard').disabled=false; if(edCanSave()) $('#ed-save').disabled=false; } }
  });
  addEventListener('beforeunload', e => { if((ED.dirty || ED.infoDirty) && !$('#editor').hidden){ e.preventDefault(); e.returnValue = ''; } });
  const check = () => { if(location.hash==='#editor' && $('#editor').hidden) edOpen(); };
  addEventListener('hashchange', check);
  if(ED_DEEP_LINK && $('#editor').hidden) edOpen(); else check();
  ovrFetch();
}

initExplore();
initTools();
initDrill();
if(typeof initQuiz==='function') initQuiz();
if(typeof initLearn==='function') initLearn();
initPerc();
init();
if(typeof initEditor==='function') initEditor();

