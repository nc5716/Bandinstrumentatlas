/* ===== Woodwind diagram ===== */
function shortName(k){ return k.name.replace(/\s*\(.*\)$/,''); }
function pressText(L, f){
  const parts = [];
  const hole = (side) => ['1','2','3'].filter(d => f.keys[side+d]).map(d => d + ({h:' (half)',q:' (¼ covered)',t:' (¾ covered)'}[f.keys[side+d]]||'')).join(' ');
  const lh = hole('L'), rh = hole('R');
  if(lh) parts.push('LH '+lh);
  if(rh) parts.push('RH '+rh);
  const other = L.keys.filter(k => !/^[LR][123]$/.test(k.id) && f.keys[k.id]).map(k => k.name);
  const trill = L.keys.filter(k => f.trill.has(k.id)).map(k => /^[LR][123]$/.test(k.id) ? (k.id[0]==='L'?'LH ':'RH ')+k.id[1] : shortName(k));
  return { press: parts.concat(other), trill };
}
function svgWW(layoutId, f, hide, mini){
  const L0 = LAYOUTS[layoutId], L = hide ? Object.assign({}, L0, {keys:L0.keys.filter(k=>!hide.includes(k.id))}) : L0, [w,h] = L.vb;
  const pt = pressText(L, f);
  const aria = (pt.press.length ? 'Press: '+pt.press.join(', ') : 'All keys open') + (pt.trill.length ? '. Trill: '+pt.trill.join(', ') : '');
  let s = `<svg class="dg ${L.flute?'dg-h':'dg-v'}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(aria)}">`;
  if(L.body) s += L.body.join('');
  for(const [x,y,tw,th] of L.tube) s += `<rect class="tube" x="${x}" y="${y}" width="${tw}" height="${th}" rx="${Math.min(tw,th)/2}"/>`;
  if(L.flute && !L.body){ s += `<ellipse class="emb" cx="40" cy="69" rx="8" ry="4.5"/>`; for(const x of L.joints) s += `<line class="joint" x1="${x}" x2="${x}" y1="58" y2="80"/>`; }
  else if(!L.flute) for(const y of L.joints) s += `<line class="joint" x1="${L.tube[0][0]}" x2="${L.tube[0][0]+L.tube[0][2]}" y1="${y}" y2="${y}"/>`;
  if(L.bocal) s += `<path class="bocal" d="M90 40 C90 26 98 16 122 10"/><path class="bocal" d="M100 196 L100 192"/>`;
  else if(!L.flute && !L.body) s += `<path class="tube" d="M${L.tube[0][0]+4} ${L.tube[0][1]+2} L${L.tube[0][0]+L.tube[0][2]/2} 2 L${L.tube[0][0]+L.tube[0][2]-4} ${L.tube[0][1]+2} Z"/>`;
  for(const k of L.keys) if(k.arm!=null) s += `<line class="rod arm" x1="${k.x}" x2="${k.x}" y1="${k.arm}" y2="${k.y-k.r}"/>`;
  if(!mini) for(const [x,y,t] of L.labels) s += `<text class="grp" x="${x}" y="${y}" text-anchor="middle">${t}</text>`;
  for(const k of L.keys){
    const st = f.trill.has(k.id) ? 'tr' : (f.keys[k.id]||'');
    const cls = (st==='c'?'on':st==='tr'?'tr':'') + (k.t==='b'?' back':'');
    s += `<g class="key ${cls}" data-k="${k.id}"><title>${esc(k.name)}${st==='c'?' — pressed':st==='tr'?' — trill this key':st?' — partly covered':''}</title>`;
    if(k.t==='p'){
      s += `<path class="kshape" d="${k.d}"/>`;
      if(S.labels && !mini && k.lab && k.lx!=null) s += `<text class="klab${k.lout?' ext':''}" x="${k.lx}" y="${k.ly}" text-anchor="middle">${k.lab}</text>`;
    } else if(k.t==='h' || (k.t==='b' && k.r)){
      if(k.ring) s += `<circle class="kring" cx="${k.x}" cy="${k.y}" r="${k.r+2.6}"/>`;
      s += `<circle class="kshape" cx="${k.x}" cy="${k.y}" r="${k.r}"/>`;
      if(L.cups && !st) s += `<circle class="cupin" cx="${k.x}" cy="${k.y}" r="${k.r*.5}"/>`;
      if(st==='h'||st==='q'||st==='t'){
        const fr = {h:.5,q:.25,t:.75}[st], id = 'c'+(++CLIP), r = k.r;
        s += `<clipPath id="${id}"><circle cx="${k.x}" cy="${k.y}" r="${r-1}"/></clipPath><rect class="partial" clip-path="url(#${id})" x="${k.x-r}" y="${k.y+r-2*r*fr}" width="${2*r}" height="${2*r*fr}"/>`;
      }
    } else {
      const rx = Math.min(k.w,k.h)/2;
      s += `<rect class="kshape" x="${k.x-k.w/2}" y="${k.y-k.h/2}" width="${k.w}" height="${k.h}" rx="${rx}"/>`;
      if(S.labels && !mini && k.lab && k.lout) s += `<text class="klab ext" x="${k.x+k.lout[0]}" y="${k.y+k.lout[1]}" text-anchor="middle">${k.lab}</text>`;
      else if(S.labels && !mini && k.lab && (k.w>=14||k.h>=16)) s += `<text class="klab" x="${k.x}" y="${k.y+2.2}" text-anchor="middle">${k.lab}</text>`;
    }
    s += `</g>`;
  }
  return s + `</svg>`;
}

