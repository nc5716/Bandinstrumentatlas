/* ===== Build woodwind data per instrument ===== */
const PARSED = {}, BRASS_OVR = {};
function buildWW(ins){
  const p = parseWW(WW_DATA[ins.data], ins.exclude);
  if(ins.maxNote){ for(const k in p.notes) if(+k > ins.maxNote) delete p.notes[k]; p.trills = p.trills.filter(t=>t.hi<=ins.maxNote); }
  const ms = Object.keys(p.notes).map(Number).sort((a,b)=>a-b);
  ins.min = ms[0]; ins.max = ms[ms.length-1];
  PARSED[ins.id] = p;
}
for(const ins of INSTRUMENTS) if(!ins.brass) buildWW(ins);
function fingerings(ins, n){
  if(ins.brass){ const o = BRASS_OVR[ins.id] && BRASS_OVR[ins.id][n]; if(o) return o.map((x,i)=>({...x, std:i===0})); return brassNote(ins, n) || []; }
  return PARSED[ins.id].notes[n] || [];
}

