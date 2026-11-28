/* ===== Brass generation (harmonic series × valve/slide lengths) ===== */
const OFF = {1:0,2:12,3:19,4:24,5:28,6:31,7:34,8:36,9:38,10:40,12:43,15:47,16:48};
const PTEND = {1:'pedal tone',2:'in tune',3:'slightly sharp',4:'in tune',5:'flat — lip up slightly',6:'slightly sharp',7:'very flat — lip up or avoid',8:'in tune',9:'slightly sharp',10:'flat',12:'sharp',15:'',16:''};
const V3 = [['0',0],['2',1],['1',2],['1-2',3],['3',3],['2-3',4],['1-3',5],['1-2-3',6]];
const V4 = V3.concat([['4',5],['2-4',6],['1-4',7],['1-2-4',8],['2-3-4',9],['1-3-4',10],['1-2-3-4',11]]);
const PREF3 = ['0','2','1','1-2','2-3','1-3','1-2-3','3'];
const PREF4 = ['0','2','1','1-2','2-3','4','2-4','1-4','1-2-4','2-3-4','1-3-4','1-2-3-4','3','1-3','1-2-3'];
const NONCOMP = {7:'1-2-4 or 1-4',8:'2-3-4',9:'1-3-4',10:'1-2-3-4',11:'not available (false tone only)'};

function comboNote(c, fam){
  if(fam==='tpt'){ if(c==='1-3') return 'Sharp; extend the 3rd-valve slide.'; if(c==='1-2-3') return 'Very sharp; extend the 3rd-valve slide.'; if(c==='1-2') return 'Slightly sharp.'; if(c==='3') return 'Same tube length as 1-2; usually a little flatter.'; }
  if(fam==='low'){ if(c==='1-3') return 'Sharp; 4 is usually better in tune.'; if(c==='1-2-3') return 'Sharp; 2-4 is usually better in tune.'; if(c==='3') return 'Same length as 1-2.'; }
  if(fam==='horn'){ if(c==='3') return 'Third valve alone tends to be flat.'; if(c==='1-2') return 'Slightly sharp.'; }
  return '';
}
function valveOpts(n, fund, partials, combos, pref, side){
  const out = [];
  for(const p of partials) for(const [c,low] of combos)
    if(!(low > 6 && p > 3) && fund + OFF[p] - low === n) out.push({p, c, low, side});
  out.sort((a,b)=> (a.p===7)-(b.p===7) || a.low-b.low || pref.indexOf(a.c)-pref.indexOf(b.c));
  return out;
}
function brassNote(inst, n){
  const B = inst.brass;
  if(B.type==='valve'){
    const combos = B.valves===4 ? V4 : V3, pref = B.valves===4 ? PREF4 : PREF3;
    const opts = valveOpts(n, B.fund, B.partials, combos, pref);
    if(B.high10 && n > 84) opts.sort((x,y)=> (y.p===10)-(x.p===10));
    return opts.slice(0, 5).map((o,i)=>({...o, std:i===0,
      note:[comboNote(o.c, B.fam), (B.valves===4 && /4/.test(o.c) && o.p===2 && NONCOMP[o.low]) ? 'Non-compensating instrument: '+NONCOMP[o.low]+'.' : ''].filter(Boolean).join(' ')}));
  }
  if(B.type==='horn'){
    const F = valveOpts(n, 36, [2,3,4,5,6,8,9,10,12,15,16], V3, PREF3, 'F');
    const Bb = B.single ? [] : valveOpts(n, 41, [2,3,4,5,6,8,9,10,12], V3, PREF3, 'B♭');
    const first = n >= 68 && !B.single ? [Bb, F] : [F, Bb];
    const list = [];
    if(first[0][0]) list.push(first[0][0]);
    if(first[1][0]) list.push(first[1][0]);
    for(const o of [...first[0].slice(1,3), ...first[1].slice(1,3)]) list.push(o);
    return list.map((o,i)=>({...o, std:i===0, single:!!B.single, note:comboNote(o.c,'horn')}));
  }
  if(B.type==='slide'){
    const out = [];
    for(const p of [2,3,4,5,6,7,8,9,10,12]) for(let pos=1; pos<=7; pos++)
      if(34 + OFF[p] - (pos-1) === n) out.push({p, pos, att:0});
    const atts = B.atts || [];
    for(const a of atts) for(const p of [2,3,4,5,6]) for(let k=1; k<=a.max; k++)
      if(34 - a.low + OFF[p] - (k-1) === n) out.push({p, pos:k, att:a.low, attName:a.name, attTag:a.tag});
    if(B.pedal) for(let pos=1; pos<=7; pos++) if(34 - (pos-1) === n) out.push({p:1, pos, att:0, pedal:true});
    out.sort((a,b)=> (a.p===1)-(b.p===1) || (a.att>0)-(b.att>0) || (a.p===7)-(b.p===7) || a.pos-b.pos);
    if(out.length && out[0].p===1 && out.some(o=>o.p!==1)){ const nonPed = out.filter(o=>o.p!==1), ped = out.filter(o=>o.p===1); out.length = 0; out.push(...nonPed, ...ped); }
    // if no plain-slide option, best attachment option = shortest position
    if(out.length && out[0].att>0) out.sort((a,b)=>(a.p===1)-(b.p===1) || a.pos-b.pos || a.att-b.att);
    return out.slice(0,6).map((o,i)=>({...o, std:i===0,
      note: o.p===1 ? 'Pedal tone (the fundamental). Relax the embouchure and use plenty of air.' : o.p===7 ? 'Seventh partial is flat: raise (shorten) the slide slightly.' : (o.att && o.pos>=6 ? 'Very long position; you may need to pull the attachment tuning slide.' : '')}));
  }
}

