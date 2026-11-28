/* ===== Brass diagrams ===== */
function svgValves(o, ins){
  const nv = ins.brass.valves || 3, on = new Set(o.c==='0' ? [] : o.c.split('-'));
  if(ins.brass.vert){
    // trumpet/mellophone, seen from the player: valve 1 at the bottom, nearest your mouthpiece
    const ys = [176,128,80], H = 250;
    let s = `<svg class="dg dg-vb" viewBox="0 0 120 ${H}" role="img" aria-label="${esc(o.c==='0'?'Open, no valves':'Valves '+o.c)}">`;
    s += `<rect class="tube" x="38" y="${ys[2]-27}" width="44" height="${ys[0]-ys[2]+54}" rx="22"/>`;
    // leadpipe and mouthpiece seen from above: tapered shank, then the cup flaring out to a rounded rim
    s += `<path class="lead" d="M60 ${ys[0]+27} V212"/>`;
    s += `<path class="mpc-body" d="M57.6 210 L62.4 210 L63.4 224 C63.6 228 67 231 70.5 233.5 Q72 235 70.5 236.6 L49.5 236.6 Q48 235 49.5 233.5 C53 231 56.4 228 56.6 224 Z"/>`;
    s += `<path class="mpc-rim" d="M49.6 234.4 Q60 232.6 70.4 234.4"/><line class="mpc-ring" x1="56.9" x2="63.1" y1="218" y2="218"/>`;
    s += `<text class="grp" x="60" y="${H-2}" text-anchor="middle">YOU</text>`;
    ys.forEach((y,i)=>{ const v = String(i+1), p = on.has(v);
      s += `<g class="key ${p?'on':''}" data-k="${v}"><title>Valve ${v}${p?' — pressed':' — up'}</title><circle class="cap" cx="60" cy="${y}" r="21"/><circle class="kshape" cx="60" cy="${y}" r="15"/><text class="vnum" x="60" y="${y+5}" text-anchor="middle">${v}</text></g>`; });
    return s + `</svg>`;
  }
  // baritone, euphonium, tuba: valves side by side as they sit in playing position
  const xs = [56,106,156,214].slice(0,nv);
  let s = `<svg class="dg dg-b" viewBox="0 0 250 100" role="img" aria-label="${esc(o.c==='0'?'Open, no valves':'Valves '+o.c)}">`;
  s += `<rect class="tube" x="26" y="30" width="160" height="40" rx="20"/>`;
  if(nv===4) s += `<path class="lead" d="M186 50 H196"/><rect class="tube" x="192" y="30" width="44" height="40" rx="20"/>`;
  xs.forEach((x,i)=>{ const v = String(i+1), p = on.has(v);
    s += `<g class="key ${p?'on':''}" data-k="${v}"><title>Valve ${v}${p?' — pressed':' — up'}</title><circle class="cap" cx="${x}" cy="50" r="21"/><circle class="kshape" cx="${x}" cy="50" r="15"/><text class="vnum" x="${x}" y="55" text-anchor="middle">${v}</text></g>`; });
  s += `<text class="grp" x="${(xs[0]+xs[nv-1])/2}" y="94" text-anchor="middle">${nv===4?'VALVES 1 · 2 · 3, 4TH AT RIGHT':'VALVES 1 · 2 · 3, INDEX TO RING'}</text>`;
  return s + `</svg>`;
}
function svgHorn(o){
  // vertical, as your left hand sits on the levers: lever 3 (ring) at the top down to the thumb trigger at the bottom, rotors on the right
  const on = new Set(o.c==='0' ? [] : o.c.split('-')), th = o.side==='B♭', single = !!o.single;
  const P = (x,y) => [136 - y, 270 - x];          // old horizontal drawing → rotated, mirrored
  const R = `transform="translate(136 270) rotate(90) scale(-1 1)"`, G = inner => `<g ${R}>${inner}</g>`;
  let s = `<svg class="dg dg-hv" viewBox="-44 0 180 270" role="img" aria-label="${esc((th?'Thumb trigger down (B♭ side), ':'F side, ')+(o.c==='0'?'open':'levers '+o.c))}">`;
  let g = `<path class="lead" d="M${single?90:30} 18 H230"/>`;
  (single?[112,158,204]:[54,112,158,204]).forEach(x=>{ g += `<circle class="cap" cx="${x}" cy="18" r="11"/><circle class="rotor" cx="${x}" cy="18" r="5"/><line class="rod" x1="${x}" x2="${x}" y1="29" y2="44"/>`; });
  if(!single) g += `<path class="rod" d="M54 44 V62"/>`;
  s += G(g);
  let [tx,ty] = P(54, 73);
  if(!single) s += `<g class="key ${th?'on':''}" data-k="T"><title>Thumb trigger — ${th?'pressed (B♭ side)':'up (F side)'}</title>${G(`<rect class="kshape" x="34" y="62" width="40" height="22" rx="11"/>`)}<text class="vnum" x="${tx}" y="${ty+5}" text-anchor="middle">T</text></g>`;
  let [lx,ly] = P(54, 98); if(!single) s += `<text class="grp" x="${lx-22}" y="${ly+3}" text-anchor="middle">THUMB</text>`;
  const fing = {1:'INDEX',2:'MIDDLE',3:'RING'};
  [1,2,3].forEach((v,i)=>{
    const x = 112 + i*46, p = on.has(String(v)), [cx,cy] = P(x, 80);
    s += `<g class="key ${p?'on':''}" data-k="${v}"><title>Lever ${v}${p?' — pressed':' — up'}</title>${G(`<path class="kshape" d="M${x-9} 44 H${x+9} L${x+15} 66 Q${x+15} 104 ${x} 104 Q${x-15} 104 ${x-15} 66 Z"/>`)}<text class="vnum" x="${cx}" y="${cy+5}" text-anchor="middle">${v}</text></g>`;
    s += `<text class="grp" x="14" y="${cy+3}" text-anchor="end">${fing[v]}</text>`;
  });
  const [rx,ry] = P(232, 18); s += `<text class="grp" x="${rx}" y="${ry-6}" text-anchor="middle">ROTORS</text>`;
  return s + `</svg>`;
}
const eqPos = (k, att) => att ? 1 + 12*Math.log2(1 + Math.pow(2, att/12)*(Math.pow(2,(k-1)/12)-1)) : k;
function svgSlide(o, mini){
  const X = p => 50 + (p-1)*26, ep = eqPos(o.pos, o.att), x = X(ep), L = 100;
  const yA = 60, yB = 82, r = (yB-yA)/2, yBell = 52;
  const pipe = (d, w=7, cls='') => `<path class="pipe-o ${cls}" d="${d}" stroke-width="${w+2.4}"/><path class="pipe-i ${cls}" d="${d}" stroke-width="${w}"/>`;
  let s = `<svg class="dg dg-b ${mini?'dg-slide-mini':''}" viewBox="0 18 330 106" role="img" aria-label="${esc((o.att?o.attName+', ':'')+'position '+o.pos)}">`;
  // bell section sits right behind the slide; the bell rim falls between 3rd and 4th position
  const rim = X(3.6);
  s += pipe(`M34 ${yB} C34 ${yB+11} 16 ${yB+11} 16 ${yB-4} L16 ${yBell+9} C16 ${yBell+2} 22 ${yBell} 32 ${yBell} L${rim-58} ${yBell}`, 6);
  s += `<path class="bell" d="M${rim-60} ${yBell-3.5} C${rim-30} ${yBell-3.5} ${rim-12} ${yBell-10} ${rim} ${yBell-26} L${rim+1} ${yBell-26} L${rim+1} ${yBell+26} L${rim} ${yBell+26} C${rim-12} ${yBell+10} ${rim-30} ${yBell+3.5} ${rim-60} ${yBell+3.5} Z"/>`;
  s += `<ellipse class="bellrim" cx="${rim}" cy="${yBell}" rx="3.4" ry="26"/>`;
  if(!mini) s += `<text class="grp" x="${rim+10}" y="${yBell-18}">BELL</text>`;
  // mouthpiece and inner slide (visible only up to the outer slide), drawn in front of the bell
  s += `<path class="mpc-cup" d="M4 ${yA-6} Q12 ${yA-6} 14 ${yA-2} L22 ${yA-1.5} L22 ${yA+1.5} L14 ${yA+2} Q12 ${yA+6} 4 ${yA+6} Z"/>`;
  s += `<text class="grp" x="12" y="${yA-11}" text-anchor="middle">YOU</text>`;
  s += pipe(`M22 ${yA} L${x} ${yA}`, 4) + pipe(`M30 ${yB} L${x} ${yB}`, 4);
  s += `<rect class="brace" x="27" y="${yA-3}" width="6" height="${yB-yA+6}" rx="3"/>`;
  s += pipe(`M${x-4} ${yA} L${x+L} ${yA} A${r} ${r} 0 0 1 ${x+L} ${yB} L${x-4} ${yB}`, 7.5, 'outer');
  for(let p=1;p<=7;p++) s += `<line class="tick" x1="${X(p)}" x2="${X(p)}" y1="${yB+14}" y2="${yB+20}"/><text class="tnum ${Math.round(ep)===p&&!o.att?'tnum-on':''}" x="${X(p)}" y="${yB+34}" text-anchor="middle">${p}</text>`;
  s += `<g class="key on"><title>Hand slide at position ${o.pos}${o.att?' with '+esc(o.attName):''}</title><path class="kshape" d="M${x-2} ${yA-7} C${x-6} ${yA+4} ${x-6} ${yB-4} ${x-2} ${yB+7} L${x+4} ${yB+7} C${x} ${yB-4} ${x} ${yA+4} ${x+4} ${yA-7} Z"/></g>`;
  if(o.att) s += `<g class="key tr-solid"><title>${esc(o.attName)} pressed</title><rect class="kshape" x="38" y="${yB+8}" width="30" height="16" rx="8"/><text class="vnum sm" x="53" y="${yB+20}" text-anchor="middle">${esc(o.attTag==='T'?'F':o.attTag)}</text></g>`;
  return s + `</svg>`;
}
