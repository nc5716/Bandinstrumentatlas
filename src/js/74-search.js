/* ===== Search ===== */
let INDEX = null;
function buildIndex(){
  INDEX = [];
  for(const ins of INSTRUMENTS){
    for(let m=ins.min; m<=ins.max; m++){
      const fs = fingerings(ins, m); if(!fs.length) continue;
      INDEX.push({ins, m, kind:'note', n:fs.length, text:(ins.name+' '+fs.map(f=>f.note||'').join(' ')+' '+(ins.brass?fs.map(f=>f.c||('position '+f.pos)).join(' '):'')).toLowerCase()});
    }
    if(!ins.brass) for(const t of PARSED[ins.id].trills) INDEX.push({ins, m:t.lo, hi:t.hi, kind:'trill', text:(ins.name+' trill '+(t.f.note||'')).toLowerCase()});
  }
}
const STOP = new Set(['the','a','for','on','in','to','of','fingering','fingerings','chart','note','notes','how','play','what','is','and','with','alt','alternate','alternates','trill','trills','written','high','low','from','up']);
function search(q){
  if(!INDEX) buildIndex();
  const rq = q.toLowerCase().trim();
  if(rq.length >= 3){
    const rud = RUDS.map((r,i)=>({r,i})).filter(({r}) => r.n.toLowerCase().includes(rq) || (/rudiment|snare|drum|percussion/.test(rq) && rq.split(/\s+/).every(w => /rudiments?|snare|drums?|percussion/.test(w) || r.n.toLowerCase().includes(w))));
    if(rud.length || /^(percussion|rudiments?|snare|drums?|timpani|marimba|xylophone|bells|vibraphone|mallets?)$/.test(rq)) return [{kind:'perc', sub: /timpani|marimba|xylophone|bells|vibraphone|mallet/.test(rq) ? 'mallets' : 'rudiments'}].concat(rud.slice(0,12).map(({r,i})=>({kind:'rud', r, i})));
  }
  q = ' '+q.toLowerCase().replace(/[♯]/g,'#').replace(/[♭]/g,'b').replace(/\s+/g,' ')+' ';
  // instruments (longest alias wins)
  let insHits = [];
  let best = 0;
  for(const ins of INSTRUMENTS) for(const a of ins.al){
    if(q.includes(' '+a+' ')){ if(a.length > best){ best = a.length; insHits = [ins]; } else if(a.length===best && !insHits.includes(ins)) insHits.push(ins); }
  }
  if(best){ const a = INSTRUMENTS.flatMap(i=>i.al).filter(x=>x.length===best && q.includes(' '+x+' '))[0]; q = q.replace(' '+a+' ', ' '); }
  const wantTrill = /\btrills?\b/.test(q), wantAlt = /\balt(ernate)?s?\b/.test(q);
  // notes
  const notes = [];
  q = q.replace(/(?:^|\s)([a-g])(#|b|s(?=\d)| ?sharp| ?flat)?(-?\d)?(?=\s)/g, (all, l, ac, o) => {
    let pc = LET[l.toUpperCase()];
    if(ac && /#|s|sharp/.test(ac)) pc = (pc+1)%12;
    if(ac && /^ ?(b|flat)$/.test(ac)) pc = (pc+11)%12;
    notes.push({pc, o: o==null?null:+o}); return ' ';
  });
  const terms = q.split(' ').filter(w => w && !STOP.has(w) && w.length>1);
  const nmatch = (m, n) => m%12===n.pc && (n.o==null || oct(m)===n.o);
  let res = INDEX.filter(e => !insHits.length || insHits.includes(e.ins));
  if(wantTrill || (notes.length===2)) res = res.filter(e=>e.kind==='trill' || (!wantTrill && false));
  else res = res.filter(e=>e.kind==='note');
  if(notes.length===1) res = res.filter(e => nmatch(e.m, notes[0]) || (e.kind==='trill' && nmatch(e.hi, notes[0])));
  if(notes.length>=2) res = res.filter(e => e.kind==='trill' && ((nmatch(e.m,notes[0])&&nmatch(e.hi,notes[1])) || (nmatch(e.m,notes[1])&&nmatch(e.hi,notes[0]))));
  if(terms.length) res = res.filter(e => terms.every(t => e.text.includes(t)));
  if(wantAlt) res = res.filter(e => e.kind!=='note' || e.n>1);
  const out = [];
  if(insHits.length && !notes.length && !terms.length && !wantTrill && !wantAlt) insHits.forEach(i => out.push({ins:i, kind:'inst'}));
  if(!insHits.length && !notes.length && !terms.length && !wantTrill) return out;
  return out.concat(res.slice(0, 40));
}
const TIPS_HTML = `<div class="tips"><p>Type an instrument, a note, or both. Add “trill” and two notes for trills, “alt” for alternates, or a key or rudiment name.</p><div class="examples">${['clarinet Bb4','trill A B flute','alto sax F#6','tuba E2','horn D5','trombone B3','side key','paradiddle'].map(x=>`<button class="ex">${x}</button>`).join('')}</div></div>`;
function renderResults(list, tips){
  const box = $('#results');
  if(!$('#q').value.trim()){ if(tips){ box.hidden = false; box.innerHTML = TIPS_HTML; box._list = []; } else box.hidden = true; return; }
  box.hidden = false;
  if(!list.length){ box.innerHTML = `<p class="empty">No matches. Try an instrument and a note, like “tenor sax F♯5”, “trill A B flute”, or a key name like “side key”.</p>`; return; }
  box.innerHTML = list.map((e,i) => {
    if(e.kind==='perc') return `<button class="res" role="option" data-i="${i}"><span class="r-main">Percussion</span><span class="r-sub">Open ${e.sub==='mallets'?'mallets &amp; timpani':'the 40 rudiments'}</span></button>`;
    if(e.kind==='rud') return `<button class="res" role="option" data-i="${i}"><span class="r-main">${esc(e.r.n)} <span class="r-tag">rudiment</span></span><span class="r-sub">Percussion · ${e.r.cat} · tier ${e.r.tier}</span></button>`;
    if(e.kind==='inst') return `<button class="res" role="option" data-i="${i}"><span class="r-main">${esc(e.ins.name)}</span><span class="r-sub">Open instrument · ${nm(e.ins.min)}–${nm(e.ins.max)}</span></button>`;
    if(e.kind==='trill') return `<button class="res" role="option" data-i="${i}"><span class="r-main">${nm(e.m)} ⇄ ${nm(e.hi)} <span class="r-tag tr">trill</span></span><span class="r-sub">${esc(e.ins.name)}</span></button>`;
    return `<button class="res" role="option" data-i="${i}"><span class="r-main">${nm(e.m)}${enh(e.m)?' / '+enh(e.m):''}</span><span class="r-sub">${esc(e.ins.name)} · ${e.n} fingering${e.n>1?'s':''}</span></button>`;
  }).join('');
  box._list = list;
}
function goResult(e){
  markPush();
  $('#results').hidden = true; closeSearch();
  const wasHome = S.view==='home';
  if(wasHome){ store.set({seen:true}); if(e.kind==='perc'||e.kind==='rud') homeLeave(); else S.view = 'note'; }
  if(e.kind==='perc'){ showPerc(e.sub, wasHome); return; }
  if(e.kind==='rud'){ PC.filter = 'all'; showPerc('rudiments', wasHome); const c = $('#rud-'+e.i); if(c){ c.classList.add('flash'); c.scrollIntoView({block:'center'}); setTimeout(()=>c.classList.remove('flash'), 1600); } return; }
  if(e.kind==='inst'){ selectInst(e.ins.id); if(wasHome) setView('note'); }
  else {
    if(S.ins!==e.ins) selectInst(e.ins.id, e.m); else selectNote(e.m);
    if(wasHome) setView('note');
    const target = e.kind==='trill' ? $('#trills-wrap') : $('#note');
    target.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth', block:'start'});
  }
}

