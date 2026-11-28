/* ===== Parsing woodwind data ===== */
function parseFing(str){
  const keys = {}, trill = new Set(), toks = str.trim().split(/\s+/);
  for(let t of toks){
    if(!t || t==='-') continue;
    let tr = false;
    if(t[0]==='^'){ tr = true; t = t.slice(1); }
    let m = /^([LR])([1-3]+)$/.exec(t), m2 = /^([LR][1-3])([hqt])$/.exec(t);
    const ids = [];
    if(m) for(const d of m[2]) ids.push(m[1]+d);
    else if(m2){ keys[m2[1]] = m2[2]; continue; }
    else ids.push(t);
    for(const id of ids){ if(tr) trill.add(id); else keys[id] = 'c'; }
  }
  return {keys, trill, raw:str.trim()};
}
function parseWW(text, exclude){
  const notes = {}, trills = [];
  const bad = f => exclude && [...Object.keys(f.keys), ...f.trill].some(k=>exclude.includes(k));
  for(let line of text.split('\n')){
    line = line.trim(); if(!line) continue;
    const r = /^(\S+?)(?:~(\S+))?\s+([=+])\s+([^;]*?)\s*(?:;\s*(.*))?$/.exec(line);
    if(!r){ console.warn('bad line', line); continue; }
    const f = parseFing(r[4]); f.note = r[5]||''; f.std = r[3]==='=';
    if(bad(f)) continue;
    const lo = parseNote(r[1]);
    if(r[2]){ trills.push({lo, hi:parseNote(r[2]), f}); continue; }
    (notes[lo] ||= []).push(f);
  }
  for(const k in notes){ const a = notes[k]; a.sort((x,y)=>(y.std-x.std)); a[0].std = true; for(let i=1;i<a.length;i++) a[i].std=false; }
  return {notes, trills};
}

