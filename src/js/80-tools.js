/* ===== Practice tools: tuner, drone, metronome, whole-band transposition ===== */
const TL = { a4:440, drone:null, droneMidi:58, droneOct:3, droneVoice:'ins', met:null, bpm:90, beats:4, sub:1, accent:true, taps:[], tuner:false, tab:'tuner', trans:'key', transKey:[6,-1], transNote:10 };

/* --- microphone + pitch detection (shared with scale play-along) --- */
const MIC = { stream:null, an:null, buf:null, users:0 };
async function micStart(){
  if(MIC.stream){ MIC.users++; return true; }
  const ac = ctx();
  const stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false, noiseSuppression:false, autoGainControl:false}});
  const src = ac.createMediaStreamSource(stream), an = ac.createAnalyser();
  an.fftSize = 4096; src.connect(an);
  Object.assign(MIC, {stream, an, src, buf:new Float32Array(an.fftSize), users:1});
  return true;
}
function micStop(force){
  if(!MIC.stream) return;
  MIC.users = force ? 0 : Math.max(0, MIC.users-1);
  if(MIC.users) return;
  MIC.stream.getTracks().forEach(t=>t.stop()); try{ MIC.src.disconnect(); }catch(e){}
  MIC.stream = null; MIC.an = null;
}
// YIN pitch estimate; returns Hz or 0 when there's no clear pitch
function micPitch(){
  if(!MIC.an) return 0;
  const x = MIC.buf; MIC.an.getFloatTimeDomainData(x);
  let rms = 0; for(let i=0;i<x.length;i++) rms += x[i]*x[i];
  rms = Math.sqrt(rms/x.length); if(rms < .008) return 0;
  const sr = AC.sampleRate, W = 2048, tMax = Math.min(2047, Math.floor(sr/26)), tMin = Math.max(2, Math.floor(sr/4500));
  const d = new Float32Array(tMax+1);
  for(let t=1;t<=tMax;t++){ let s = 0; for(let j=0;j<W;j++){ const v = x[j]-x[j+t]; s += v*v; } d[t] = s; }
  let run = 0; d[0] = 1;
  for(let t=1;t<=tMax;t++){ run += d[t]; d[t] = run ? d[t]*t/run : 1; }
  let tau = -1;
  for(let t=tMin;t<=tMax;t++){ if(d[t] < .12){ while(t+1<=tMax && d[t+1] < d[t]) t++; tau = t; break; } }
  if(tau < 0) return 0;
  const a = d[tau-1]||d[tau], b = d[tau], c = d[tau+1]||d[tau], den = a - 2*b + c;
  const shift = den ? (a - c)/(2*den) : 0;
  return sr/(tau + shift);
}
const hzToMidi = f => 69 + 12*Math.log2(f/TL.a4);

/* --- tuner --- */
let TUNE_T = null, TUNE_H = [];
async function tunerToggle(){
  if(TL.tuner){ tunerStop(); return; }
  try{ await micStart(); }catch(e){ $('#tn-msg').textContent = 'Microphone access was blocked. Allow the microphone for this site in your browser settings, then try again.'; return; }
  TL.tuner = true; $('#tn-go').innerHTML = icon('stop') + ' Stop tuner'; $('#tn-msg').textContent = 'Listening… play a long, steady note.';
  TUNE_H = [];
  TUNE_T = setInterval(()=>{
    const f = micPitch();
    if(!f){ TUNE_H = []; tunerShow(null); return; }
    TUNE_H.push(f); if(TUNE_H.length > 5) TUNE_H.shift();
    const med = TUNE_H.slice().sort((a,b)=>a-b)[Math.floor(TUNE_H.length/2)];
    tunerShow(med);
  }, 60);
}
function tunerStop(){ if(!TL.tuner) return; clearInterval(TUNE_T); TL.tuner = false; micStop(); const b = $('#tn-go'); if(b) b.innerHTML = icon('mic') + ' Start tuner'; tunerShow(null); const m = $('#tn-msg'); if(m) m.textContent = ''; }
function tunerShow(f){
  const box = $('#tn-read'); if(!box) return;
  if(!f){ box.classList.add('idle'); $('#tn-note').innerHTML = '—'; $('#tn-sub').textContent = TL.tuner ? 'No steady pitch yet' : ''; $('#tn-cents').textContent = ''; tunerNeedle(0, true); return; }
  box.classList.remove('idle');
  const mf = hzToMidi(f), m = Math.round(mf), c = Math.round((mf - m)*100), ins = S.ins;
  const written = m - ins.tr;
  $('#tn-note').innerHTML = ins.tr ? `${PCN[((written%12)+12)%12]}<span class="o">${oct(written)}</span>` : `${PCN[((m%12)+12)%12]}<span class="o">${oct(m)}</span>`;
  $('#tn-sub').textContent = ins.tr ? `Written for ${ins.name} · concert ${nm(m)} · ${f.toFixed(1)} Hz` : `Concert pitch · ${f.toFixed(1)} Hz`;
  $('#tn-cents').textContent = Math.abs(c) <= 4 ? 'In tune' : c > 0 ? `${c} cents sharp — pull out / relax` : `${-c} cents flat — push in / more air`;
  $('#tn-cents').className = 'tn-cents ' + (Math.abs(c) <= 4 ? 'ok' : Math.abs(c) <= 15 ? 'near' : 'off');
  tunerNeedle(c);
}
function tunerNeedle(c, idle){
  const n = $('#tn-needle'); if(!n) return;
  n.setAttribute('transform', `rotate(${Math.max(-50,Math.min(50,c))*0.9} 150 150)`);
  n.classList.toggle('idle', !!idle);
}

/* --- drone --- */
function droneStop(){
  if(!TL.drone) return;
  const g = TL.drone, t = AC.currentTime;
  g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t+.25);
  setTimeout(()=>{ try{ g.disconnect(); }catch(e){} }, 400);
  TL.drone = null; const b = $('#dr-go'); if(b) b.innerHTML = icon('play') + ' Start drone';
}
function droneStart(){
  droneStop();
  const ac = ctx(), bus = ac.createGain(); bus.gain.value = 1; bus.connect(ac.destination);
  const m = TL.droneMidi % 12 + 12*(TL.droneOct+1), cents = 1200*Math.log2(TL.a4/440);
  if(TL.droneVoice==='pure'){
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle'; o.frequency.value = TL.a4*Math.pow(2,(m-69)/12);
    g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(.18, ac.currentTime+.3);
    o.connect(g); g.connect(bus); o.start();
    const o5 = ac.createOscillator(), g5 = ac.createGain(); o5.type='sine'; o5.frequency.value = o.frequency.value*1.5; g5.gain.value = TL.fifth ? .07 : 0; o5.connect(g5); g5.connect(bus); o5.start();
  } else {
    const v = TL.droneVoice==='ins' ? voice() : TL.droneVoice;
    tone(m + cents/100, 0, 900, v, bus);
    if(TL.fifth) tone(m + 7 + cents/100, 0, 900, v, bus);
  }
  TL.drone = bus; $('#dr-go').innerHTML = icon('stop') + ' Stop drone';
}

/* --- metronome (look-ahead scheduler) --- */
const MET = { next:0, beat:0, timer:null };
function click(t, strong, sub){
  const ac = AC, o = ac.createOscillator(), g = ac.createGain();
  o.type = 'square'; o.frequency.value = sub ? 900 : strong ? 1760 : 1180;
  const lvl = sub ? .05 : strong ? .22 : .14;
  g.gain.setValueAtTime(lvl, t); g.gain.exponentialRampToValueAtTime(.0001, t + .045);
  o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t+.06);
}
function metTick(){
  const ac = AC, spb = 60/TL.bpm, step = spb/TL.sub;
  while(MET.next < ac.currentTime + .12){
    const pos = MET.beat, beatIdx = Math.floor(pos/TL.sub) % TL.beats, isBeat = pos % TL.sub === 0;
    click(MET.next, isBeat && beatIdx===0 && TL.accent, !isBeat);
    if(isBeat){ const d = (MET.next - ac.currentTime)*1000; setTimeout(()=>metFlash(beatIdx), Math.max(0,d)); }
    MET.next += step; MET.beat = (MET.beat+1) % (TL.beats*TL.sub);
  }
}
function metFlash(i){ document.querySelectorAll('.mt-dot').forEach((d,k)=>d.classList.toggle('on', k===i)); }
function metStart(){ const ac = ctx(); MET.next = ac.currentTime + .08; MET.beat = 0; clearInterval(MET.timer); MET.timer = setInterval(metTick, 25); TL.met = true; $('#mt-go').innerHTML = icon('stop') + ' Stop'; }
function metStop(){ clearInterval(MET.timer); MET.timer = null; TL.met = false; const b = $('#mt-go'); if(b) b.innerHTML = icon('play') + ' Start'; metFlash(-1); }
function metRestartIfOn(){ if(TL.met){ metStop(); metStart(); } }
const TEMPO_WORDS = [[40,'Grave'],[50,'Largo'],[60,'Larghetto'],[66,'Adagio'],[76,'Andante'],[108,'Moderato'],[120,'Allegro'],[168,'Vivace'],[176,'Presto'],[200,'Prestissimo']];
const tempoWord = b => { let w = TEMPO_WORDS[0][1]; for(const [x,n] of TEMPO_WORDS) if(b>=x) w = n; return w; };

/* --- whole-band transposition --- */
const BAND_ORDER = ['flute','piccolo','altoflute','oboe','englishhorn','bassoon','contrabassoon','ebclarinet','clarinet','altoclarinet','bassclarinet','contraalto','contrabass','sopranosax','altosax','tenorsax','barisax','trumpet','flugelhorn','mellophone','horn','trombone','basstrombone','euphonium','baritonetc','tuba','sousaphone'];
const sigTxt = (L,a) => { const f = fifthsOf(L,a); return f===0 ? 'no sharps or flats' : f>0 ? `${f} sharp${f>1?'s':''}` : `${-f} flat${f<-1?'s':''}`; };
function transTable(){
  const rows = [], list = BAND_ORDER.map(id=>INSTRUMENTS.find(i=>i.id===id)).filter(Boolean).concat(INSTRUMENTS.filter(i=>!BAND_ORDER.includes(i.id) && !i.variantOf));
  if(TL.trans==='key'){
    const [L,a] = TL.transKey;
    for(const ins of list){ const [wL,wA] = writtenTonic(L,a,ins,false); rows.push(`<tr class="${ins===S.ins||S.ins.variantOf===ins.id?'me':''}"><td>${esc(ins.name)}</td><td>${ins.key}</td><td class="big">${tonicName(wL,wA)} major</td><td>${sigTxt(wL,wA)}</td></tr>`); }
    return `<table class="tt"><thead><tr><th>Instrument</th><th>Pitched in</th><th>Written key</th><th>Key signature</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
  }
  const pc = TL.transNote;
  for(const ins of list){ const w = ((pc - ins.tr)%12+12)%12; rows.push(`<tr class="${ins===S.ins||S.ins.variantOf===ins.id?'me':''}"><td>${esc(ins.name)}</td><td>${ins.key}</td><td class="big">${PCN[w]}</td><td>${ins.tr ? (ins.tr>0?'sounds higher than written':'sounds lower than written') : 'concert pitch'}</td></tr>`); }
  return `<table class="tt"><thead><tr><th>Instrument</th><th>Pitched in</th><th>Written note</th><th></th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

const TOOL_TABS = [['tuner','Tuner'], ['drone','Drone'], ['metro','Metronome'], ['transpose','Transpose']];
// Leaving the Tuner, Drone or Metronome sub-tab stops that tool's sound
function toolsPick(id){
  if(TL.tab===id) return;
  if(TL.tab==='tuner') tunerStop(); else if(TL.tab==='drone') droneStop(); else if(TL.tab==='metro') metStop();
  TL.tab = id; saveSub('tools', id); renderTools();
}
function renderTools(){
  const ins = S.ins;
  TL.tab = subFor('tools', TL.tab, TOOL_TABS.map(t => t[0]));
  renderSubtabs($('#tl-tabs'), TOOL_TABS.map(([id,label]) => ({id, label})), TL.tab, toolsPick, 'Tools', 'tl-panel');
  document.querySelectorAll('#tools .tl-grid > .panel').forEach(p => { p.hidden = p.dataset.tp !== TL.tab; });
  $('#tl-trans-key').innerHTML = MAJOR_KEYS.slice().sort((p,q)=>fifthsOf(...p)-fifthsOf(...q)).map(k=>`<option value="${k[0]},${k[1]}" ${k[0]===TL.transKey[0]&&k[1]===TL.transKey[1]?'selected':''}>${tonicName(k[0],k[1])} major</option>`).join('');
  $('#tl-trans-note').innerHTML = PCN.map((n,i)=>`<option value="${i}" ${i===TL.transNote?'selected':''}>${n}</option>`).join('');
  $('#tl-trans-key').hidden = TL.trans!=='key'; $('#tl-trans-note').hidden = TL.trans!=='note';
  document.querySelectorAll('.tl-tm').forEach(b=>{ const on = b.dataset.m===TL.trans; b.classList.toggle('is-on',on); b.setAttribute('aria-pressed',on); });
  $('#tl-table').innerHTML = transTable();
  $('#dr-note').innerHTML = PCN.map((n,i)=>`<option value="${i}" ${i===TL.droneMidi%12?'selected':''}>${n} (concert)</option>`).join('');
  $('#dr-written').textContent = ins.tr ? `= ${PCN[((TL.droneMidi - ins.tr)%12+12)%12]} written for ${ins.name}` : '';
  $('#dr-ins').textContent = `${shortName(ins)} tone`;
  $('#tn-ins').innerHTML = ins.tr ? `<span class="badge" title="Shows written pitch for ${esc(ins.name)}">Written pitch</span>` : '';
  $('#mt-bpm').textContent = TL.bpm; $('#mt-word').textContent = tempoWord(TL.bpm); $('#mt-tempo').value = TL.bpm;
  $('#mt-dots').innerHTML = Array.from({length:TL.beats},(_, i)=>`<span class="mt-dot ${i===0&&TL.accent?'acc':''}"></span>`).join('');
  document.querySelectorAll('.mt-b').forEach(b=>{ const on = +b.dataset.b===TL.beats; b.classList.toggle('is-on',on); b.setAttribute('aria-pressed',on); });
  document.querySelectorAll('.mt-s').forEach(b=>{ const on = +b.dataset.s===TL.sub; b.classList.toggle('is-on',on); b.setAttribute('aria-pressed',on); });
  $('#tn-a4').value = TL.a4; $('#tn-a4v').textContent = TL.a4;
  setHash(ins.id+'-tools'); store.set({ins:ins.id});
}
function leaveView(prev, next){ if(prev==='tools'){ tunerStop(); } if(prev==='learn' && typeof rhStop==='function') rhStop(); if(prev==='scale' && typeof paStop==='function') paStop(); }
function initTools(){
  { const st = savedSub('tools'); if(TOOL_TABS.some(t => t[0]===st)) TL.tab = st; }
  $('#tn-go').onclick = tunerToggle;
  $('#tn-a4').oninput = e => { TL.a4 = +e.target.value; $('#tn-a4v').textContent = TL.a4; if(TL.drone) droneStart(); };
  $('#dr-go').onclick = () => TL.drone ? droneStop() : droneStart();
  $('#dr-note').onchange = e => { TL.droneMidi = +e.target.value; renderTools(); if(TL.drone) droneStart(); };
  $('#dr-oct').onchange = e => { TL.droneOct = +e.target.value; if(TL.drone) droneStart(); };
  $('#dr-voice').onchange = e => { TL.droneVoice = e.target.value; if(TL.drone) droneStart(); };
  $('#dr-fifth').onchange = e => { TL.fifth = e.target.checked; if(TL.drone) droneStart(); };
  $('#mt-go').onclick = () => TL.met ? metStop() : metStart();
  $('#mt-tempo').oninput = e => { TL.bpm = +e.target.value; $('#mt-bpm').textContent = TL.bpm; $('#mt-word').textContent = tempoWord(TL.bpm); };
  document.querySelectorAll('.mt-step').forEach(b => b.onclick = () => { TL.bpm = Math.max(30, Math.min(240, TL.bpm + +b.dataset.d)); renderTools(); });
  document.querySelectorAll('.mt-b').forEach(b => b.onclick = () => { TL.beats = +b.dataset.b; renderTools(); metRestartIfOn(); });
  document.querySelectorAll('.mt-s').forEach(b => b.onclick = () => { TL.sub = +b.dataset.s; renderTools(); metRestartIfOn(); });
  $('#mt-acc').onchange = e => { TL.accent = e.target.checked; renderTools(); };
  $('#mt-tap').onclick = () => {
    const now = performance.now(); TL.taps = TL.taps.filter(t => now - t < 2500); TL.taps.push(now);
    if(TL.taps.length >= 2){ const iv = []; for(let i=1;i<TL.taps.length;i++) iv.push(TL.taps[i]-TL.taps[i-1]); const avg = iv.slice(-4).reduce((a,b)=>a+b,0)/Math.min(4,iv.length); TL.bpm = Math.max(30, Math.min(240, Math.round(60000/avg))); renderTools(); }
  };
  document.querySelectorAll('.tl-tm').forEach(b => b.onclick = () => { TL.trans = b.dataset.m; renderTools(); });
  $('#tl-trans-key').onchange = e => { TL.transKey = e.target.value.split(',').map(Number); renderTools(); };
  $('#tl-trans-note').onchange = e => { TL.transNote = +e.target.value; renderTools(); };
  $('#tl-drone-bb').onclick = () => { TL.droneMidi = 10; renderTools(); droneStart(); };
}

