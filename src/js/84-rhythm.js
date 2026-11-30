/* ===== Rhythm cards: every common subdivision, drawn and playable ===== */
// tokens: 1 whole, 2 half, 4 quarter, 8 eighth, 16 sixteenth, 32 thirty-second; "." = dotted; "r" prefix = rest
// tup: [n, inTimeOf] squeezes n notes into the time of inTimeOf; span = beats covered by one pattern repetition
const RH_SECTIONS = [
  {h:'Note values and beat divisions', cards:[
    {t:'Whole note', ts:[4,4], pat:['1'], span:4, c:['1 (2 3 4)']},
    {t:'Half notes', ts:[4,4], pat:['2','2'], span:4, c:['1 (2)','3 (4)']},
    {t:'Dotted half + quarter', ts:[4,4], pat:['2.','4'], span:4, c:['1 (2 3)','4']},
    {t:'Quarter notes', ts:[4,4], pat:['4'], c:['#']},
    {t:'Eighth notes', ts:[4,4], pat:['8','8'], c:['#','&']},
    {t:'Eighth-note triplets', ts:[4,4], pat:['8','8','8'], tup:[3,2], c:['#','trip','let']},
    {t:'Sixteenth notes', ts:[4,4], pat:['16','16','16','16'], c:['#','e','&','a']},
    {t:'Quintuplets (five per beat)', ts:[2,4], pat:['16','16','16','16','16'], tup:[5,4], c:['#','·','·','·','·']},
    {t:'Sextuplets (sixteenth-note triplets)', ts:[2,4], pat:['16','16','16','16','16','16'], tup:[6,4], c:['#','la','li','&','la','li']},
    {t:'Thirty-second notes', ts:[2,4], pat:['32','32','32','32','32','32','32','32'], c:['#','','e','','&','','a','']},
    {t:'Quarter-note triplets', ts:[4,4], pat:['4','4','4'], tup:[3,2], span:2, c:['#','trip','let']},
    {t:'Half-note triplets', ts:[4,4], pat:['2','2','2'], tup:[3,2], span:4, c:['1','trip','let']},
  ]},
  {h:'Sixteenth-note combinations (one beat)', cards:[
    {t:'Eighth + two sixteenths', ts:[4,4], pat:['8','16','16'], c:['#','&','a']},
    {t:'Two sixteenths + eighth', ts:[4,4], pat:['16','16','8'], c:['#','e','&']},
    {t:'Sixteenth-eighth-sixteenth', ts:[4,4], pat:['16','8','16'], c:['#','e','a']},
    {t:'Dotted eighth + sixteenth', ts:[4,4], pat:['8.','16'], c:['#','a']},
    {t:'Sixteenth + dotted eighth', ts:[4,4], pat:['16','8.'], c:['#','e']},
    {t:'Eighth rest + eighth', ts:[4,4], pat:['r8','8'], c:['(#)','&']},
    {t:'Eighth rest + two sixteenths', ts:[4,4], pat:['r8','16','16'], c:['(#)','&','a']},
    {t:'Sixteenth rest + three sixteenths', ts:[4,4], pat:['r16','16','16','16'], c:['(#)','e','&','a']},
    {t:'Sixteenth rest, sixteenth, eighth', ts:[4,4], pat:['r16','16','8'], c:['(#)','e','&']},
    {t:'Sixteenth rest, eighth, sixteenth', ts:[4,4], pat:['r16','8','16'], c:['(#)','e','a']},
    {t:'Sixteenth rest + dotted eighth', ts:[4,4], pat:['r16','8.'], c:['(#)','e']},
    {t:'Dotted eighth rest + sixteenth', ts:[4,4], pat:['r8.','16'], c:['(#)','a']},
    {t:'Two sixteenths + eighth rest', ts:[4,4], pat:['16','16','r8'], c:['#','e','(&)']},
  ]},
  {h:'Triplet combinations (one beat)', cards:[
    {t:'Quarter + eighth (triplet)', ts:[4,4], pat:['4','8'], tup:[3,2], c:['#','let']},
    {t:'Eighth + quarter (triplet)', ts:[4,4], pat:['8','4'], tup:[3,2], c:['#','trip']},
    {t:'Rest + two triplet eighths', ts:[4,4], pat:['r8','8','8'], tup:[3,2], c:['(#)','trip','let']},
    {t:'Triplet with middle rest', ts:[4,4], pat:['8','r8','8'], tup:[3,2], c:['#','(trip)','let']},
    {t:'Two triplet eighths + rest', ts:[4,4], pat:['8','8','r8'], tup:[3,2], c:['#','trip','(let)']},
  ]},
  {h:'Across the beat', cards:[
    {t:'Dotted quarter + eighth', ts:[4,4], pat:['4.','8'], span:2, c:['# (#2)','&']},
    {t:'Syncopation: eighth-quarter-eighth', ts:[4,4], pat:['8','4','8'], span:2, c:['#','& (#2)','&']},
    {t:'Quarter rest + quarter', ts:[4,4], pat:['r4','4'], span:2, c:['(#)','#2']},
  ]},
  {h:'Compound meter (6/8)', cards:[
    {t:'Dotted quarters', ts:[6,8], pat:['4.'], c:['#']},
    {t:'Three eighths', ts:[6,8], pat:['8','8','8'], c:['#','la','li']},
    {t:'Quarter + eighth', ts:[6,8], pat:['4','8'], c:['#','li']},
    {t:'Eighth + quarter', ts:[6,8], pat:['8','4'], c:['#','la']},
    {t:'Six sixteenths', ts:[6,8], pat:['16','16','16','16','16','16'], c:['#','ta','la','ta','li','ta']},
    {t:'Dotted eighth, sixteenth, eighth', ts:[6,8], pat:['8.','16','8'], c:['#','ta','li']},
    {t:'Dotted half', ts:[6,8], pat:['2.'], span:2, c:['1 (2)']},
  ]},
];
const RH_ALL = RH_SECTIONS.flatMap(s => s.cards);
function rhTok(tok){
  const rest = tok[0]==='r', s = rest ? tok.slice(1) : tok, dot = s.endsWith('.'), v = +s.replace('.','');
  return {rest, v, dot, q:(4/v)*(dot?1.5:1)};   // q = length in quarter notes
}
// expand a card into one full bar of events
function rhBar(card){
  const [num, den] = card.ts, beatQ = den===8 ? 1.5 : 4/den, beats = den===8 ? num/3 : num;
  const span = card.span || 1, reps = Math.round(beats/span), f = card.tup ? card.tup[1]/card.tup[0] : 1;
  const ev = []; let t = 0;
  for(let r=0;r<reps;r++) card.pat.forEach((tok,i) => {
    const k = rhTok(tok), d = k.q*f;
    const c = (card.c[i]||'').replace('#2', String(r*span+2)).replace('#', String(r*span+1));
    ev.push({...k, d, t, c, rep:r, beat:Math.floor(t/beatQ + 1e-6)}); t += d;
  });
  return {ev, beatQ, total:t, beats};
}
const restSvg = (k, x, ly) => {
  const key = k.v===1?'rw':k.v===2?'rh':k.v===4?'rq':k.v===8?'r8':k.v===16?'r16':'r32', sc = 9.5/250;
  const yb = {rw:572, rh:358, rq:360, r8:350, r16:250, r32:340}[key], dx = {rw:-6, rh:-6, rq:-4, r8:-4, r16:-5, r32:-6}[key];
  return `<path class="rh-rest" d="${RESTG[key]}" transform="translate(${x+dx} ${ly + yb*sc}) scale(${sc} ${-sc})"/>`;
};
function svgRhythm(card, ri){
  const {ev, total} = rhBar(card), W = 380, x0 = 40, usable = W - x0 - 16, ly = 50, stemH = 30;
  const xs = ev.map(e => x0 + (e.t/total)*usable + 6);
  let s = `<svg class="rh" viewBox="0 0 ${W} 96" role="img" aria-label="${esc(card.t)}"><line class="rh-l" x1="6" x2="${W-6}" y1="${ly}" y2="${ly}"/><line class="rh-bar" x1="${W-6}" x2="${W-6}" y1="${ly-12}" y2="${ly+12}"/>`;
  s += `<text class="rh-ts" x="16" y="${ly-2}" text-anchor="middle">${card.ts[0]}</text><text class="rh-ts" x="16" y="${ly+14}" text-anchor="middle">${card.ts[1]}</text>`;
  const lvl = k => k.v===8 ? 1 : k.v===16 ? 2 : k.v===32 ? 3 : 0;
  // beam groups: consecutive beamable notes in the same beat (rests break beams)
  const groups = []; let cur = null;
  ev.forEach((e,i) => { if(!e.rest && lvl(e)>0){ if(cur && cur.beat===e.beat && cur.last===i-1){ cur.idx.push(i); cur.last = i; } else { cur = {beat:e.beat, idx:[i], last:i}; groups.push(cur); } } else cur = null; });
  const beamed = new Set(groups.filter(g=>g.idx.length>1).flatMap(g=>g.idx));
  ev.forEach((e,i) => {
    const x = xs[i];
    s += `<g class="rh-n" data-r="${ri}" data-i="${i}">`;
    if(e.rest) s += restSvg(e, x, ly);
    else {
      const sx = x+5.2, top = ly-stemH;
      s += `<ellipse class="${e.v<=2?'rh-ho':'rh-h'}" cx="${x}" cy="${ly}" rx="6" ry="4.3" transform="rotate(-20 ${x} ${ly})"/>`;
      if(e.v>1) s += `<line class="rh-s" x1="${sx}" x2="${sx}" y1="${ly-1}" y2="${top}"/>`;
      if(!beamed.has(i)) for(let k=0;k<lvl(e);k++) s += `<path class="rh-f" d="M${sx} ${top+k*7} C ${sx+1} ${top+k*7+6} ${sx+10} ${top+k*7+9} ${sx+8} ${top+k*7+19} C ${sx+7} ${top+k*7+13} ${sx+3} ${top+k*7+10} ${sx} ${top+k*7+8} Z"/>`;
    }
    if(e.dot) s += `<circle class="rh-dot" cx="${x+11}" cy="${ly-2}" r="1.8"/>`;
    s += `</g><text class="rh-c" x="${x}" y="${ly+30}" text-anchor="middle">${esc(e.c)}</text>`;
  });
  for(const g of groups.filter(g=>g.idx.length>1)){
    const a = g.idx[0], z = g.idx[g.idx.length-1], y = ly-stemH;
    s += `<rect class="rh-b" x="${xs[a]+4.4}" y="${y-1}" width="${xs[z]-xs[a]+1.6}" height="4"/>`;
    for(const L of [2,3]) for(let k=0;k<g.idx.length;k++){
      const i = g.idx[k]; if(lvl(ev[i]) < L) continue;
      const nx = g.idx[k+1], pv = g.idx[k-1], yy = y - 1 + (L-1)*6;
      if(nx!=null && lvl(ev[nx])>=L) s += `<rect class="rh-b" x="${xs[i]+4.4}" y="${yy}" width="${xs[nx]-xs[i]+1.6}" height="4"/>`;
      else if(!(pv!=null && lvl(ev[pv])>=L)){ const back = nx==null || (pv!=null && ev[pv].dot); s += `<rect class="rh-b" x="${back?xs[i]-3.8:xs[i]+4.4}" y="${yy}" width="9" height="4"/>`; }
    }
  }
  // tuplet numbers / brackets
  if(card.tup){
    const n = card.tup[0], per = card.pat.length;
    for(let r=0; r*per < ev.length; r++){
      const a = r*per, z = a+per-1, mid = (xs[a]+xs[z])/2 + 5, y = ly-stemH-8;
      const allBeamed = card.pat.every((tk,j)=>beamed.has(a+j));
      if(!allBeamed) s += `<path class="rh-br" d="M${xs[a]} ${y+4} V${y} H${mid-7} M${mid+7} ${y} H${xs[z]+6} V${y+4}"/>`;
      s += `<text class="rh-3" x="${mid}" y="${y+3}" text-anchor="middle">${n}</text>`;
    }
  }
  return s + `</svg>`;
}
/* --- playback --- */
let RHP = null;
function snareHit(t, vel){
  const ac = AC, n = ac.createBufferSource(), hp = ac.createBiquadFilter(), g = ac.createGain();
  n.buffer = noiseBuf(); hp.type = 'highpass'; hp.frequency.value = 1500;
  g.gain.setValueAtTime(.55*vel, t); g.gain.exponentialRampToValueAtTime(.001, t + .14);
  n.connect(hp); hp.connect(g); g.connect(RHP ? RHP.bus : ac.destination); n.start(t, Math.random()*.5); n.stop(t+.16);
  const o = ac.createOscillator(), og = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(140, t+.06);
  og.gain.setValueAtTime(.35*vel, t); og.gain.exponentialRampToValueAtTime(.001, t+.09);
  o.connect(og); og.connect(RHP ? RHP.bus : ac.destination); o.start(t); o.stop(t+.1);
}
function rhStop(){
  if(!RHP) return;
  RHP.timers.forEach(clearTimeout);
  const bus = RHP.bus; try{ bus.gain.setValueAtTime(0, AC.currentTime); }catch(e){} setTimeout(()=>{ try{ bus.disconnect(); }catch(e){} }, 60);
  document.querySelectorAll('.rh-n.on').forEach(e=>e.classList.remove('on'));
  document.querySelectorAll('.rh-play.is-on').forEach(e=>{ e.classList.remove('is-on'); e.innerHTML = icon('play') + ' Play'; });
  RHP = null;
}
function rhPlay(ri, opts){
  rhStop();
  const card = RH_ALL[ri], {ev, beatQ, beats, total} = rhBar(card);
  const bpm = opts.bpm || 80, beatS = 60/bpm, qs = beatS/beatQ;   // tempo is beats per minute (dotted quarter in 6/8)
  const ac = ctx(), bus = ac.createGain(); bus.connect(ac.destination);
  RHP = {bus, timers:[], ri};
  const t0 = ac.currentTime + .1, lead = beats*beatS;
  for(let b=0;b<beats*2;b++) click(t0 + b*beatS, b%beats===0, false);   // a count-in bar, then clicks under the rhythm
  ev.forEach((e,i) => {
    const at = lead + e.t*qs;
    if(!e.rest){
      if(opts.drum) snareHit(t0 + at, i===0 ? 1 : .8);
      else tone(opts.pitch, .1 + at, Math.max(.07, e.d*qs*.85), opts.voice, bus);
    }
    RHP.timers.push(setTimeout(()=>{ document.querySelectorAll('.rh-n.on').forEach(x=>x.classList.remove('on')); document.querySelector(`.rh-n[data-r="${ri}"][data-i="${i}"]`)?.classList.add('on'); }, (.1+at)*1000));
  });
  RHP.timers.push(setTimeout(rhStop, (.1 + lead + total*qs + .4)*1000));
  const b = document.querySelector(`.rh-play[data-r="${ri}"]`); if(b){ b.classList.add('is-on'); b.innerHTML = icon('stop') + ' Stop'; }
}
function rhythmsHtml(drum){
  return `<p class="ln-p">Count out loud, tap your foot on the beat, then play. Each card plays a one-bar count-in, then the rhythm ${drum?'on snare':'in your instrument\'s sound'} with clicks on the beat. Counts in parentheses are held or rested.</p>
  <div class="row rh-opts"><label class="fld inl"><span>Tempo <b id="rh-bpmv">${RH_BPM}</b></span><input id="rh-bpm" type="range" min="40" max="160" value="${RH_BPM}"></label></div>
  ${RH_SECTIONS.map(sec => `<div class="sec-h rh-sec"><h3>${esc(sec.h)}</h3></div><div class="rh-grid">${sec.cards.map(card => { const i = RH_ALL.indexOf(card); return `<div class="rh-card"><div class="rh-top"><b>${esc(card.t)}</b><button class="mini rh-play" data-r="${i}">${icon('play')} Play</button></div>${svgRhythm(card,i)}</div>`; }).join('')}</div>`).join('')}`;
}
let RH_BPM = 80;
function rhBind(box, drum){
  box.addEventListener('click', e => {
    const rp = e.target.closest('.rh-play'); if(!rp) return;
    const ri = +rp.dataset.r;
    if(RHP && RHP.ri===ri){ rhStop(); return; }
    rhPlay(ri, drum() ? {drum:true, bpm:RH_BPM} : {pitch:learnPitch(), voice:voice(), bpm:RH_BPM});
  });
  box.addEventListener('input', e => { if(e.target.id==='rh-bpm'){ RH_BPM = +e.target.value; const v = box.querySelector('#rh-bpmv'); if(v) v.textContent = RH_BPM; } });
}

