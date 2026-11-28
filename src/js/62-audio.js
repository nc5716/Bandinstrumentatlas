/* ===== Audio: synthesized instrument-like tones ===== */
// Harmonic recipes are rough approximations of each instrument's spectrum (clarinet = odd harmonics, flute = nearly pure, brass = bright with a slower "blooming" attack).
const VOICES = {
  flute:   {h:[1,.32,.12,.05,.025], att:.07, rel:.12, lp:5200, vib:[5.2,9], breath:.05},
  oboe:    {h:[.55,1,.9,.7,.5,.35,.25,.15,.1], att:.03, rel:.08, lp:4200, vib:[5.4,5], bp:1400},
  bassoon: {h:[.65,1,.85,.6,.45,.3,.2,.12], att:.04, rel:.1, lp:2000, vib:[5,4], bp:500},
  ehorn:   {h:[.8,1,.75,.5,.32,.2,.12,.07], att:.04, rel:.1, lp:3000, vib:[5,4], bp:1000},
  clarinet:{h:[1,.03,.6,.03,.35,.03,.2,.02,.12,.02,.07], att:.035, rel:.09, lp:3600},
  sax:     {h:[1,.85,.65,.55,.42,.32,.25,.18,.12,.08,.05], att:.035, rel:.1, lp:3200, vib:[5,7], breath:.02},
  trumpet: {h:[.75,1,.95,.8,.65,.5,.36,.25,.16,.1,.06], att:.06, rel:.1, lp:5200, bloom:true},
  mello:   {h:[.9,1,.75,.5,.32,.2,.12,.07], att:.06, rel:.12, lp:2800, bloom:true},
  horn:    {h:[1,.55,.3,.16,.08,.04], att:.09, rel:.18, lp:1500, bloom:true},
  trombone:{h:[.85,1,.8,.6,.45,.32,.22,.14,.08], att:.07, rel:.14, lp:2600, bloom:true},
  euph:    {h:[1,.62,.36,.2,.1,.05], att:.08, rel:.16, lp:1700, bloom:true},
  tuba:    {h:[1,.72,.42,.22,.11,.05], att:.09, rel:.18, lp:950, bloom:true},
};
const VOICE_OF = {englishhorn:'ehorn', ebclarinet:'clarinet', contraalto:'clarinet', contrabass:'clarinet', piccolo:'flute', flute:'flute', oboe:'oboe', bassoon:'bassoon', clarinet:'clarinet', bassclarinet:'clarinet', altosax:'sax', tenorsax:'sax', barisax:'sax', trumpet:'trumpet', mellophone:'mello', horn:'horn', trombone:'trombone', basstrombone:'trombone', euphonium:'euph', baritonetc:'euph', tuba:'tuba', altoflute:'flute', contrabassoon:'bassoon', altoclarinet:'clarinet', sopranosax:'sax', flugelhorn:'mello', hornf:'horn', basstrombonedep:'trombone', euphonium3:'euph', tuba3:'tuba', sousaphone:'tuba'};
let AC = null, WAVES = {}, NOISE = null;
function ctx(){
  AC = AC || new (window.AudioContext||window.webkitAudioContext)();
  if(AC.state==='suspended') AC.resume();
  return AC;
}
function waveFor(name){
  if(WAVES[name]) return WAVES[name];
  const h = VOICES[name].h, re = new Float32Array(h.length+1), im = new Float32Array(h.length+1);
  h.forEach((a,i)=>{ im[i+1] = a; });
  return WAVES[name] = AC.createPeriodicWave(re, im);
}
function noiseBuf(){
  if(NOISE) return NOISE;
  const b = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), d = b.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
  return NOISE = b;
}
function tone(midi, t0, dur, voiceName, out){
  const ac = ctx(), V = VOICES[voiceName||'clarinet'], f0 = 440*Math.pow(2,(midi-69)/12);
  const t = ac.currentTime + t0, end = t + dur;
  const o = ac.createOscillator(); o.setPeriodicWave(waveFor(voiceName||'clarinet')); o.frequency.value = f0;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .5;
  const top = Math.min(V.lp, 18000);
  if(V.bloom){ lp.frequency.setValueAtTime(Math.max(300, f0*1.5), t); lp.frequency.linearRampToValueAtTime(top, t + V.att*2.2); }
  else lp.frequency.value = top;
  const g = ac.createGain(), peak = .2;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t+V.att); g.gain.setValueAtTime(peak*.92, Math.max(t+V.att, end-V.rel)); g.gain.linearRampToValueAtTime(0, end);
  let node = lp;
  if(V.bp){ const bp = ac.createBiquadFilter(); bp.type='peaking'; bp.frequency.value = V.bp; bp.gain.value = 5; bp.Q.value = 1.2; lp.connect(bp); node = bp; }
  const dest = out || ac.destination;
  o.connect(lp); node.connect(g); g.connect(dest);
  if(V.vib && dur > .35){
    const lfo = ac.createOscillator(), lg = ac.createGain();
    lfo.frequency.value = V.vib[0]; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(V.vib[1], t+.35);
    lfo.connect(lg); lg.connect(o.detune); lfo.start(t); lfo.stop(end+.05);
  }
  if(V.breath){
    const n = ac.createBufferSource(), nb = ac.createBiquadFilter(), ng = ac.createGain();
    n.buffer = noiseBuf(); n.loop = true; nb.type='bandpass'; nb.frequency.value = Math.min(f0*3, 9000); nb.Q.value = 1.4;
    ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(V.breath, t+.03); ng.gain.linearRampToValueAtTime(V.breath*.4, t+.3); ng.gain.linearRampToValueAtTime(0, end);
    n.connect(nb); nb.connect(ng); ng.connect(dest); n.start(t); n.stop(end+.05);
  }
  o.start(t); o.stop(end+.05);
}
const voice = () => VOICE_OF[S.ins.id];
function playNote(m){ try{ tone(m + S.ins.tr, 0, 1.3, voice()); }catch(e){} }
function playTrill(lo, hi){ try{ for(let i=0;i<14;i++) tone((i%2?hi:lo)+S.ins.tr, i*.11, .12, voice()); }catch(e){} }

