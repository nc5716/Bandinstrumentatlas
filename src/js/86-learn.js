/* ===== Learn: how it works, trouble notes, rhythms, articulations, percussion ===== */
const LN = { sub:'inst', rplay:null, timp:null };
const GROUP_OF = {clarinet:'clar', ebclarinet:'clar', altoclarinet:'clar', bassclarinet:'clar', contraalto:'clar', contrabass:'clar',
  piccolo:'flute', flute:'flute', altoflute:'flute', oboe:'oboe', englishhorn:'oboe', bassoon:'bassoon', contrabassoon:'bassoon',
  sopranosax:'sax', altosax:'sax', tenorsax:'sax', barisax:'sax', trumpet:'tpt', flugelhorn:'tpt', mellophone:'tpt', baritonetc:'tpt',
  horn:'horn', hornf:'horn', trombone:'tbn', basstrombone:'tbn', basstrombonedep:'tbn', euphonium:'low', euphonium3:'low', tuba:'low', tuba3:'low', sousaphone:'low'};
const n_ = s => parseNote(s);
const HOW = {
  clar:`The clarinet behaves like a pipe closed at one end, so it favors the odd harmonics. That is why the register key doesn't give you an octave: it jumps a <b>twelfth</b> (an octave and a fifth). Low E with the register key becomes B in the middle of the staff, and every low-register fingering does the same. The throat tones (G4 to B♭4) sit in between, played on a very short tube with the A and G♯ keys, which is why they sound thinner.`,
  flute:`The flute is open at both ends, so it overblows by <b>octaves</b>. Many low and middle notes use the same fingering, and faster, more focused air moves you up. Higher notes use vented fingerings that open small holes so the upper partials speak.`,
  oboe:`The oboe's conical bore overblows by <b>octaves</b>. The octave keys (and the half-hole for C♯5–E♭5) open small vents near the top of the tube so the second harmonic speaks cleanly instead of the fundamental.`,
  bassoon:`The bassoon's long conical bore overblows by <b>octaves</b>. Instead of a single octave key, bassoonists use the whisper key to keep the low register stable and "flick" keys on the left thumb to help slurs into the upper register speak cleanly.`,
  sax:`The saxophone's conical bore overblows by <b>octaves</b>, so the upper octave uses the same fingerings as the lower octave plus the octave key. The thumb key automatically opens one of two octave vents, depending on whether G is down. Palm keys extend the top beyond C♯6.`,
  tpt:`Your lips buzz to choose a note from the <b>harmonic series</b> of the tube, the set of notes it plays naturally. The valves don't pick a note; each one adds tubing (2 lowers a half step, 1 a whole step, 3 a step and a half), which shifts the whole series down. Combinations add up, but not perfectly, so 1-3 and 1-2-3 run sharp.`,
  horn:`Your lips choose a note from the <b>harmonic series</b>, and the rotary valves add tubing to lower it. A double horn is two horns in one: the F side is long (rich, but the high partials are crowded together), and the thumb trigger switches to the shorter B♭ side, where the partials are farther apart and high notes are more secure.`,
  tbn:`Your lips choose a note from the <b>harmonic series</b>, and the slide changes the length of the tube. Each position out lowers the whole series by a half step, from 1st to 7th. The F attachment (trigger) adds a loop of tubing that lowers everything by a perfect fourth, so notes in 6th and 7th can be played much closer in.`,
  low:`Your lips choose a note from the <b>harmonic series</b>, and the valves add tubing to lower it. On a compensating 4-valve instrument the 4th valve replaces 1-3 and adds extra tubing in combinations so the low register stays in tune. Without a 4th valve, low notes use 1-3 and 1-2-3 and run sharp.`,
};
const TIPS = {
  clar:[
    {n:['G4','G#4','A4','Bb4'], t:'Throat tones sound thin', d:'Add right-hand "resonance" fingers on throat G, A♭, A and B♭. They darken the tone and often bring the pitch down slightly.'},
    {n:['A4','B4','C5'], t:'Crossing the break', d:'Going from throat A or B♭ up to B or C, keep your right hand down on the throat notes so only the left hand and register key move.'},
    {n:['B4','C5','C#5'], t:'Pinky alternation', d:'B, C and C♯ in the upper register have left- and right-pinky options. Plan which pinky you use so you never slide one finger between two keys.'},
    {n:['E3','F3'], t:'Low E and F', d:'Seal every hole and the pinky keys completely. Leaks show up first on the lowest notes.'},
    {n:['E6','F6','G6'], t:'Altissimo', d:'Voice higher (tongue arched, as in "eee"), keep the air fast and steady, and expect fingerings to vary by instrument.'},
  ],
  flute:[
    {n:['C#5'], t:'C♯ is unstable', d:'With almost every key open, C♯5 tends to be sharp and thin. Keep the air focused and well supported.'},
    {n:['D5','Eb5'], t:'Lift the left index finger', d:'Second-octave D and E♭ need LH 1 up. Forgetting it makes them crack down an octave.'},
    {n:['E6'], t:'High E', d:'High E is hard to slot without a split-E mechanism. Use fast, narrow air, or try the alternates on the note page.'},
    {n:['C4','C#4','D4'], t:'Low register', d:'Relax the lips, aim the air a little more down into the embouchure hole, and use slower, warmer air.'},
  ],
  oboe:[
    {n:['C#5','D5','Eb5'], t:'Half-hole', d:'Roll or slide your left index finger to open just the top part of its hole. Too little opening cracks down; too much sounds thin.'},
    {n:['F4','F5'], t:'Choosing an F', d:'Pick forked F, left F or the F resonance fingering based on the notes around it, so you never slide the right ring finger.'},
    {n:['Bb3','B3'], t:'Lowest notes', d:'Low B and B♭ need a well-sealed hand, a relaxed embouchure and steady support. Start them softly.'},
  ],
  bassoon:[
    {n:['A3','Bb3','B3','C4','D4'], t:'Flicking', d:'When slurring up to these notes, quickly tap ("flick") the matching left-thumb vent key at the start of the note so it doesn\'t crack.'},
    {n:['Bb1','B1','C2'], t:'Low notes', d:'Keep the whisper key down, open the throat and use plenty of slow air. Low notes speak best when started gently.'},
  ],
  sax:[
    {n:['D6','Eb6','E6','F6'], t:'Palm keys', d:'Palm-key notes tend to run sharp and thin. Open the throat, don\'t bite, and add right-hand fingers for resonance if needed.'},
    {n:['Bb3','B3','C4'], t:'Low notes honk', d:'Drop the jaw slightly, keep the air warm and fast, and start softly. Seal the left pinky table completely.'},
    {n:['D5'], t:'Middle D', d:'The first note that uses the neck octave vent can sound stuffy or crack. Keep steady air and a relaxed throat.'},
    {n:['Bb4','Bb5'], t:'Choose your B♭', d:'Use the bis key B♭ in flat keys, side B♭ in chromatic passages, and 1+1 B♭ in fast sharp-key passages.'},
  ],
  tpt:[
    {n:['D4','C#4'], t:'Low D and C♯', d:'1-3 and 1-2-3 are very sharp. Kick out the 3rd-valve slide with your left ring finger.'},
    {n:['E4','A4'], t:'1-2 notes', d:'Low E and A (fingered 1-2) are slightly sharp. Use the 1st-valve slide, or try 3 as an alternate.'},
    {n:['E5'], t:'Fifth partial', d:'Top-space E sits on the flat 5th partial. Lip it up slightly and listen.'},
    {n:['C#5','D5'], t:'Sharp partial', d:'Fingered on the 6th partial, these notes tend sharp. Lip down slightly or use the 1st-valve slide.'},
  ],
  horn:[
    {n:['G#4','A4'], t:'Switching sides', d:'Most players switch to the B♭ side (thumb down) around G♯4. Practice slurs across the switch so the change is invisible.'},
    {n:['E5','F5','G5'], t:'High register', d:'Partials crowd together high on the F side. The B♭ side spaces them out and is safer for high notes.'},
    {n:['C3','D3'], t:'Low register', d:'Open the aperture, drop the jaw and use slow, warm air. The F side gives a fuller low register.'},
  ],
  tbn:[
    {n:['D4'], t:'D in 1st is flat', d:'D4 in 1st position is on the flat 5th partial. Lip it up, or use 4th position.'},
    {n:['F4'], t:'F in 1st or 6th', d:'F4 can be played in 1st or 6th. Use 6th when it saves a long slide move from nearby notes.'},
    {n:['B2','C3'], t:'Long positions', d:'With an F attachment, B2 and C3 can be played in trigger positions instead of 7th and 6th, which is much faster.'},
    {n:['Bb3'], t:'Check your 1st position', d:'B♭3 in 1st position is in tune. Use it to check your slide placement and embouchure.'},
  ],
  low:[
    {n:['C2','B1'], t:'Low C and B', d:'On a compensating 4-valve instrument use the 4th-valve fingerings instead of 1-3 and 1-2-3, which run sharp.'},
    {n:['D3','D2'], t:'Flat 5th partial', d:'D on the 5th partial tends flat. Lip it up or check with a tuner.'},
    {n:['F2','F1'], t:'Use the 4th valve', d:'On 4-valve instruments, the 4th valve gives a better-in-tune low F than 1-3.'},
  ],
};
// a pair of notes sharing a fingering, apart from the register/octave key (or identical)
function regPair(ins){
  if(ins.brass) return null;
  const P = PARSED[ins.id].notes, ms = Object.keys(P).map(Number).sort((a,b)=>a-b);
  let same = null;
  for(const m of ms) for(const iv of [12,19]){
    const a = P[m][0], b = P[m+iv] && P[m+iv][0]; if(!b) continue;
    const ka = Object.keys(a.keys), kb = Object.keys(b.keys);
    const extra = kb.filter(k=>!ka.includes(k) || a.keys[k]!==b.keys[k]), miss = ka.filter(k=>!kb.includes(k));
    if(!miss.length && extra.length===1 && /^(R|T|O1)$/.test(extra[0])) return {lo:m, hi:m+iv, key:extra[0], a, b};
    if(!miss.length && !extra.length && !same && iv===12) same = {lo:m, hi:m+iv, key:null, a, b};
  }
  return same;
}
function seriesList(ins){
  const B = ins.brass, out = [];
  if(B.type==='slide'){ for(const p of [2,3,4,5,6,7,8,9,10]){ const m = 34 + OFF[p]; if(m>=ins.min && m<=ins.max) out.push({m,p}); } }
  else { const fund = B.type==='horn' ? 36 : B.fund, parts = B.type==='horn' ? [2,3,4,5,6,8,9,10,12,15,16] : B.partials; for(const p of parts){ const m = fund + OFF[p]; if(m>=ins.min && m<=ins.max) out.push({m,p}); } }
  return out;
}
function renderLearnInst(){
  const ins = S.ins, g = GROUP_OF[ins.id], nameL = shortName(ins).replace(/ in F$/,'').replace(' / Cornet','').replace(/, 3-valve$/,'').toLowerCase().replace(/^b♭ |^e♭ /,(x)=>x.toUpperCase()).replace(/^(B♭|E♭) /,'$1 ');
  let h = `<div class="panel"><div class="panel-h"><h3>How the ${esc(nameL)} works</h3></div><p class="ln-p">${HOW[g]||''}</p>`;
  if(ins.brass){
    const s = seriesList(ins);
    h += `<p class="fine">The open ${ins.brass.type==='slide'?'(1st position) ':''}harmonic series on the ${esc(nameL)}, written pitch. Select a note to hear it.</p><div class="ln-series">${s.map(o=>`<button class="ln-chip" data-n="${o.m}"><b>${nm(o.m)}</b><span>partial ${o.p}</span></button>`).join('')}</div><div class="row"><button class="btn primary" id="ln-series-play">${icon('play')} Play the series</button></div>`;
  } else {
    const pr = regPair(ins);
    if(pr){
      const kn = pr.key ? xpKeyName(ins, pr.key) : null;
      h += `<p class="fine">${kn ? `Same fingering plus the <b>${esc(kn)}</b>: ${nm(pr.lo)} becomes ${nm(pr.hi)} (${pr.hi-pr.lo===19?'a twelfth':'an octave'} higher).` : `The exact same fingering plays ${nm(pr.lo)} and ${nm(pr.hi)}. Faster air takes you up the octave.`}</p>
        <div class="ln-pair">${wwCard(pr.a, ins, false, `<div class="tr-head"><span class="mono">${nm(pr.lo)}</span><button class="mini ln-hear" data-n="${pr.lo}">${icon('play')} Hear</button></div>`)}${wwCard(pr.b, ins, false, `<div class="tr-head"><span class="mono">${nm(pr.hi)}</span><button class="mini ln-hear" data-n="${pr.hi}">${icon('play')} Hear</button></div>`)}</div>`;
    }
  }
  h += `</div>`;
  const tips = (TIPS[g]||[]).map(tp => ({...tp, ms: tp.n.map(n_).filter(m => m!=null && m>=ins.min && m<=ins.max && fingerings(ins,m).length)})).filter(tp => tp.ms.length);
  if(tips.length){
    h += `<div class="panel"><div class="panel-h"><h3>Trouble notes &amp; tips</h3>${helpBtn('Common problem spots.')}<span class="ct keep badge">Written pitch</span></div><div class="ln-tips">`;
    h += tips.map(tp => `<div class="ln-tip"><p class="ln-tt">${esc(tp.t)}</p><p>${esc(tp.d)}</p><div class="ln-notes">${tp.ms.map(m=>`<button class="ln-go" data-n="${m}">${nm(m)} →</button>`).join('')}</div></div>`).join('');
    h += `</div></div>`;
  }
  return h;
}

const learnPitch = () => { const ins = S.ins, R = VA[ins.id]; let m = (R ? R.chrom[0] : ins.min) + 7; while(m < ins.max && !fingerings(ins,m).length) m++; return m + ins.tr; };
function renderLearn(){
  const ins = S.ins, box = $('#learn');
  LN.sub = subFor('learn', LN.sub, ['inst','rhythm']);
  let h = `${viewTitle('Learn')}<div id="ln-tabs" class="subtabs-host"></div>`;
  h += `<div id="ln-panel">` + (LN.sub==='inst' ? `<div class="ln-stack">${renderLearnInst()}</div>` : rhythmsHtml(false)) + `</div>`;
  box.innerHTML = h;
  renderSubtabs($('#ln-tabs'), [{id:'inst', label:shortName(ins)}, {id:'rhythm', label:'Rhythms'}], LN.sub, id => { rhStop(); LN.sub = id; saveSub('learn', id); renderLearn(); }, 'Learn topics', 'ln-panel');
  setHash(ins.id+'-learn'); store.set({ins:ins.id});
}
function initLearn(){
  { const sl = savedSub('learn'); if(['inst','rhythm'].includes(sl)) LN.sub = sl; }
  const box = $('#learn');
  rhBind(box, () => false);
  box.addEventListener('click', e => {
    const t = e.target;
    const ch = t.closest('.ln-chip, .ln-hear'); if(ch){ playNote(+ch.dataset.n); return; }
    if(t.closest('#ln-series-play')){ seriesList(S.ins).forEach((o,i)=>{ try{ tone(o.m + S.ins.tr, i*.45, .42, voice()); }catch(e){} }); return; }
    const go = t.closest('.ln-go'); if(go){ markPush(); S.note = +go.dataset.n; setView('note'); window.scrollTo({top: $('.ihead').offsetTop - 70}); return; }
  });
}

