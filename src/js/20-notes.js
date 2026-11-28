/* ===== Notes ===== */
const SPELL = {
  mixed:['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'],
  sharp:['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],
  flat:['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B']};
let PCN = SPELL.mixed;
const LET = {C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const oct = m => Math.floor(m/12)-1;
const nm = m => PCN[m%12]+oct(m);
const enh = m => { const pc = m%12; if(![1,3,6,8,10].includes(pc)) return null; return (PCN[pc]===SPELL.sharp[pc] ? SPELL.flat[pc] : SPELL.sharp[pc]) + oct(m); };
const slug = m => PCN[m%12].replace('♯','s').replace('♭','b')+oct(m);
function parseNote(s){
  const r = /^([A-Ga-g])(#|s|b|♯|♭)?(-?\d)$/.exec(s.trim());
  if(!r) return null;
  let m = LET[r[1].toUpperCase()] + 12*(+r[3]+1);
  if(r[2]==='#'||r[2]==='s'||r[2]==='♯') m++;
  if(r[2]==='b'||r[2]==='♭') m--;
  return m;
}
const IV = {1:'half step',2:'whole step'};

